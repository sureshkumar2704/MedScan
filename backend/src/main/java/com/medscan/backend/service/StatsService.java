package com.medscan.backend.service;

import com.medscan.backend.model.AdherenceLog;
import com.medscan.backend.repository.mongo.AdherenceRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class StatsService {

    @Autowired
    private AdherenceRepository adherenceRepository;

    public Map<String, Object> getUserStats(Long userId) {
        LocalDateTime sevenDaysAgo = LocalDateTime.now().minusDays(7);
        List<AdherenceLog> logs = adherenceRepository.findByUserIdAndTimestampAfter(userId, sevenDaysAgo);

        int taken = 0;
        int missed = 0;
        int skipped = 0;

        for (AdherenceLog log : logs) {
            String status = log.getStatus();
            if (status != null) {
                if (status.equalsIgnoreCase("TAKEN")) taken++;
                else if (status.equalsIgnoreCase("MISSED")) missed++;
                else if (status.equalsIgnoreCase("SKIPPED")) skipped++;
            }
        }

        int total = taken + missed + skipped;
        double rate = total > 0 ? (double) taken / total * 100 : 0;

        Map<String, Object> stats = new HashMap<>();
        stats.put("adherenceRate", Math.round(rate));
        stats.put("takenCount", taken);
        stats.put("missedCount", missed);
        stats.put("skippedCount", skipped);
        stats.put("totalLogs", total);
        
        return stats;
    }
}
