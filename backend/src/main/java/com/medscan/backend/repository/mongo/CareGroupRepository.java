package com.medscan.backend.repository.mongo;

import com.medscan.backend.model.CareGroup;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CareGroupRepository extends MongoRepository<CareGroup, Long> {
    List<CareGroup> findByAdminId(Long adminId);
    List<CareGroup> findByMemberUserIdsContaining(Long userId);
}
