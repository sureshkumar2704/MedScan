package com.medscan.backend.service;

import com.medscan.backend.model.CareGroup;
import com.medscan.backend.model.GroupActivity;
import com.medscan.backend.model.User;
import com.medscan.backend.repository.mongo.GroupActivityRepository;
import com.medscan.backend.repository.mongo.CareGroupRepository;
import com.medscan.backend.repository.mongo.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class GroupService {

    @Autowired
    private CareGroupRepository careGroupRepository;
    
    @Autowired
    private UserRepository userRepository;

    @Autowired
    private GroupActivityRepository groupActivityRepository;

    @Autowired
    private SequenceGeneratorService sequenceGeneratorService;

    public CareGroup createGroup(Long adminId, String groupName) {
        User admin = userRepository.findById(adminId)
                .orElseThrow(() -> new RuntimeException("Admin not found"));
        CareGroup group = new CareGroup();
        group.setId(sequenceGeneratorService.generateSequence("groups_sequence"));
        group.ensureCreatedAt();
        group.setAdminId(adminId);
        group.getMemberUserIds().add(adminId);
        group.setGroupName(groupName);
        CareGroup saved = careGroupRepository.save(group);

        // Log activity
        groupActivityRepository.save(new GroupActivity(
                saved.getId(), adminId, "GROUP_CREATED",
                admin.getFullName() + " created group \"" + groupName + "\""));

        return saved;
    }

    public void addMember(Long groupId, Long adminId, Long userId) {
        CareGroup group = careGroupRepository.findById(groupId)
                .orElseThrow(() -> new RuntimeException("Group not found"));

        // Enforce admin-only member addition
        if (group.getAdminId() == null || !group.getAdminId().equals(adminId)) {
            throw new RuntimeException("Only the group admin can add members");
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (!group.getMemberUserIds().contains(userId)) {
            group.getMemberUserIds().add(userId);
            careGroupRepository.save(group);
        }

        // Log activity
        User admin = userRepository.findById(adminId)
            .orElseThrow(() -> new RuntimeException("Admin not found"));
        groupActivityRepository.save(new GroupActivity(
                groupId, adminId, "MEMBER_ADDED",
                admin.getFullName() + " added " + user.getFullName() + " to the group"));
    }

    // Contact Discovery — uses indexed query instead of scanning all users
    public List<User> checkContactsRegistered(List<String> phoneNumbers) {
        return userRepository.findByPhoneNumberIn(phoneNumbers);
    }

    public List<CareGroup> getUserGroups(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        List<CareGroup> adminGroups = careGroupRepository.findByAdminId(userId);
        List<CareGroup> memberGroups = careGroupRepository.findByMemberUserIdsContaining(userId);

        List<CareGroup> allGroups = new ArrayList<>();
        for (CareGroup g : adminGroups) {
            if (allGroups.stream().noneMatch(x -> x.getId().equals(g.getId()))) allGroups.add(g);
        }
        for (CareGroup g : memberGroups) {
            if (allGroups.stream().noneMatch(x -> x.getId().equals(g.getId()))) allGroups.add(g);
        }
        return allGroups;
    }

    public List<User> getGroupMembers(Long groupId) {
        CareGroup group = careGroupRepository.findById(groupId)
                .orElseThrow(() -> new RuntimeException("Group not found"));

        List<Long> ids = group.getMemberUserIds();
        if (ids == null || ids.isEmpty()) return List.of();
        return userRepository.findByIdIn(ids);
    }

    public List<GroupActivity> getGroupActivity(Long groupId) {
        return groupActivityRepository.findByGroupIdOrderByTimestampDesc(groupId);
    }

    // Log an activity event for a group (e.g., dose taken by a member)
    public void logGroupActivity(Long groupId, Long userId, String type, String message) {
        groupActivityRepository.save(new GroupActivity(groupId, userId, type, message));
    }
}
