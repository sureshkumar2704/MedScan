package com.medscan.backend.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.LocalDateTime;

@Document(collection = "group_activity")
public class GroupActivity {

    @Id
    private String id;
    
    private Long groupId;
    private Long performedByUserId;
    private String activityType; // MEMBER_ADDED, SCHEDULE_CHANGED, MEDICATION_ADDED
    private String message;
    private LocalDateTime timestamp;

    public GroupActivity() {}

    public GroupActivity(Long groupId, Long performedByUserId, String activityType, String message) {
        this.groupId = groupId;
        this.performedByUserId = performedByUserId;
        this.activityType = activityType;
        this.message = message;
        this.timestamp = LocalDateTime.now();
    }
    
    // Getters and Setters
    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public Long getGroupId() { return groupId; }
    public void setGroupId(Long groupId) { this.groupId = groupId; }
    public Long getPerformedByUserId() { return performedByUserId; }
    public void setPerformedByUserId(Long performedByUserId) { this.performedByUserId = performedByUserId; }
    public String getActivityType() { return activityType; }
    public void setActivityType(String activityType) { this.activityType = activityType; }
    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
    public LocalDateTime getTimestamp() { return timestamp; }
    public void setTimestamp(LocalDateTime timestamp) { this.timestamp = timestamp; }
}
