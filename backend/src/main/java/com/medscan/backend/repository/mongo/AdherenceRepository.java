package com.medscan.backend.repository.mongo;

import com.medscan.backend.model.AdherenceLog;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface AdherenceRepository extends MongoRepository<AdherenceLog, String> {
    List<AdherenceLog> findByUserId(Long userId);
    List<AdherenceLog> findByScheduleId(Long scheduleId);
    List<AdherenceLog> findByUserIdIn(List<Long> userIds);
    List<AdherenceLog> findByUserIdAndTimestampAfter(Long userId, LocalDateTime timestamp);
}
