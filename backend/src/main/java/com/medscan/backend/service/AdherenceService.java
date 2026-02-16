package com.medscan.backend.service;

import com.medscan.backend.model.AdherenceLog;
import com.medscan.backend.model.CareGroup;
import com.medscan.backend.model.MedicationSchedule;
import com.medscan.backend.repository.mongo.AdherenceRepository;
import com.medscan.backend.repository.mongo.CareGroupRepository;
import com.medscan.backend.repository.mongo.MedicationScheduleRepository;
import com.medscan.backend.repository.mongo.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.Collections;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class AdherenceService {

    private static final int LOW_STOCK_THRESHOLD_DAYS = 3;

    @Autowired
    private AdherenceRepository adherenceRepository;

    @Autowired
    private MedicationScheduleRepository scheduleRepository;

    @Autowired
    private CareGroupRepository careGroupRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private GroupService groupService;

    public AdherenceLog logAdherence(Long userId, Long scheduleId, String status, String reason) {
        // 1. Fetch schedule to get medicine name
        Optional<MedicationSchedule> scheduleOpt = scheduleRepository.findById(scheduleId);
        String medicineName = "Unknown";
        if (scheduleOpt.isPresent()) {
            MedicationSchedule schedule = scheduleOpt.get();
            medicineName = schedule.getMedicine() != null ? schedule.getMedicine().getName() : "Unknown";
        }

        // 2. Create and Save Log to MongoDB
        AdherenceLog log = new AdherenceLog(
                scheduleId,
                userId,
                medicineName,
                LocalDateTime.now(),
                status,
                reason
        );
        AdherenceLog savedLog = adherenceRepository.save(log);

        // 3. Update Stock if TAKEN
        if ("TAKEN".equalsIgnoreCase(status) && scheduleOpt.isPresent()) {
            MedicationSchedule schedule = scheduleOpt.get();
            if (schedule.getCurrentStock() != null && schedule.getCurrentStock() > 0) {
                int amountToSubtract = 1;
                if (schedule.getDoseAmount() != null) {
                    amountToSubtract = (int) Math.ceil(schedule.getDoseAmount());
                }
                int newStock = Math.max(0, schedule.getCurrentStock() - amountToSubtract);
                schedule.setCurrentStock(newStock);
                scheduleRepository.save(schedule);
            }

            // 4. Log to Group Activity for all groups the user is a member of
            logToUserGroups(userId, medicineName, status);
        } else if ("MISSED".equalsIgnoreCase(status)) {
            // Also log missed doses to groups
            logToUserGroups(userId, medicineName, status);
        }
        // SNOOZED logs are tracked but not broadcast to groups

        return savedLog;
    }

    private void logToUserGroups(Long userId, String medicineName, String status) {
        String fullName = userRepository.findById(userId)
                .map(u -> u.getFullName() != null && !u.getFullName().isBlank() ? u.getFullName() : u.getUsername())
                .orElse("User " + userId);

        List<CareGroup> groups = careGroupRepository.findByMemberUserIdsContaining(userId);
        // Also include groups where the user is admin
        List<CareGroup> adminGroups = careGroupRepository.findByAdminId(userId);
        for (CareGroup g : adminGroups) {
            if (groups.stream().noneMatch(x -> x.getId().equals(g.getId()))) groups.add(g);
        }

        for (CareGroup group : groups) {
            String verb = "TAKEN".equalsIgnoreCase(status) ? "took" : "missed";
            String message = fullName + " " + verb + " " + medicineName;
            groupService.logGroupActivity(
                    group.getId(), userId, "DOSE_" + status.toUpperCase(), message);
        }
    }

    /**
     * Check if a schedule has low stock.
     * Low stock = remaining doses < (daily doses * LOW_STOCK_THRESHOLD_DAYS)
     */
    public boolean isLowStock(MedicationSchedule schedule) {
        if (schedule.getCurrentStock() == null) return false;
        int dailyDoses = schedule.getScheduleTimes() != null ? schedule.getScheduleTimes().size() : 1;
        int doseAmount = schedule.getDoseAmount() != null ? (int) Math.ceil(schedule.getDoseAmount()) : 1;
        int threshold = dailyDoses * doseAmount * LOW_STOCK_THRESHOLD_DAYS;
        return schedule.getCurrentStock() <= threshold;
    }

    public List<AdherenceLog> getUserHistory(Long userId) {
        return adherenceRepository.findByUserId(userId);
    }

    public List<AdherenceLog> getGroupAdherence(Long groupId) {
        CareGroup group = careGroupRepository.findById(groupId)
                .orElseThrow(() -> new RuntimeException("Group not found"));

        List<Long> userIds = group.getMemberUserIds();
        if (userIds == null || userIds.isEmpty()) return Collections.emptyList();
        return adherenceRepository.findByUserIdIn(userIds);
    }
}
