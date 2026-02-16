package com.medscan.backend.service;

import com.medscan.backend.model.MedicationSchedule;
import com.medscan.backend.model.ScheduleTime;
import com.medscan.backend.model.User;
import com.medscan.backend.model.Medicine;
import com.medscan.backend.repository.mongo.MedicationScheduleRepository;
import com.medscan.backend.repository.mongo.MedicineRepository;
import com.medscan.backend.repository.mongo.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalTime;
import java.util.List;

@Service
public class ScheduleService {

    @Autowired
    private MedicationScheduleRepository scheduleRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private MedicineRepository medicineRepository;

    @Autowired
    private SequenceGeneratorService sequenceGeneratorService;

    public List<MedicationSchedule> getUserSchedules(Long userId) {
        return scheduleRepository.findByUserIdAndIsActiveTrue(userId);
    }

    public MedicationSchedule createSchedule(Long userId, Long medicineId, MedicationSchedule scheduleData, List<LocalTime> times) {
        User user = userRepository.findById(userId).orElseThrow(() -> new RuntimeException("User not found"));
        Medicine medicine = medicineRepository.findById(medicineId).orElseThrow(() -> new RuntimeException("Medicine not found"));

        if (scheduleData.getId() == null) {
            scheduleData.setId(sequenceGeneratorService.generateSequence("schedules_sequence"));
        }
        scheduleData.ensureCreatedAt();
        scheduleData.setUserId(user.getId());
        scheduleData.setMedicineId(medicine.getId());
        scheduleData.setMedicine(medicine);

        MedicationSchedule savedSchedule = scheduleData;

        // Add times
        if (times != null) {
            for (LocalTime time : times) {
                ScheduleTime scheduleTime = new ScheduleTime();
                scheduleTime.setScheduledTime(time);
                savedSchedule.addScheduleTime(scheduleTime);
            }
        }

        return scheduleRepository.save(savedSchedule);
    }

    public void deleteSchedule(Long scheduleId) {
        scheduleRepository.deleteById(scheduleId);
    }
}
