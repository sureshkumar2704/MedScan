package com.medscan.backend.repository.mongo;

import com.medscan.backend.model.Medicine;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MedicineRepository extends MongoRepository<Medicine, Long> {
    List<Medicine> findByNameContainingIgnoreCase(String name);
}
