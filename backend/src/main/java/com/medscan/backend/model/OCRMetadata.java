package com.medscan.backend.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.LocalDateTime;

@Document(collection = "ocr_metadata")
public class OCRMetadata {

    @Id
    private String id;
    
    private Long userId;
    private String imageHash;
    private String extractedTextRaw;
    private String userCorrections;
    private LocalDateTime timestamp;

    public OCRMetadata() {}

    public OCRMetadata(Long userId, String imageHash, String extractedTextRaw) {
        this.userId = userId;
        this.imageHash = imageHash;
        this.extractedTextRaw = extractedTextRaw;
        this.timestamp = LocalDateTime.now();
    }
    
    // Getters and Setters
    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public String getImageHash() { return imageHash; }
    public void setImageHash(String imageHash) { this.imageHash = imageHash; }
    public String getExtractedTextRaw() { return extractedTextRaw; }
    public void setExtractedTextRaw(String extractedTextRaw) { this.extractedTextRaw = extractedTextRaw; }
    public String getUserCorrections() { return userCorrections; }
    public void setUserCorrections(String userCorrections) { this.userCorrections = userCorrections; }
    public LocalDateTime getTimestamp() { return timestamp; }
    public void setTimestamp(LocalDateTime timestamp) { this.timestamp = timestamp; }
}
