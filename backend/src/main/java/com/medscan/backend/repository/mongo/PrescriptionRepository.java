package com.medscan.backend.repository.mongo;

import com.medscan.backend.model.Prescription;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PrescriptionRepository extends MongoRepository<Prescription, Long> {
    List<Prescription> findByUserId(Long userId);
    List<Prescription> findByVerifiedByUserTrueAndProcessedForTrainingFalse();
}
