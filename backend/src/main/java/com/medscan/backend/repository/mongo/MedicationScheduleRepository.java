package com.medscan.backend.repository.mongo;

import com.medscan.backend.model.MedicationSchedule;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MedicationScheduleRepository extends MongoRepository<MedicationSchedule, Long> {
    List<MedicationSchedule> findByUserId(Long userId);
    List<MedicationSchedule> findByUserIdAndIsActiveTrue(Long userId);
}
