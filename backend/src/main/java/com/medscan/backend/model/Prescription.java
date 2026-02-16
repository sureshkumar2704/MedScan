package com.medscan.backend.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.LocalDateTime;

@Document(collection = "prescriptions")
public class Prescription {

    @Id
    private Long id;

    private Long userId;

    private String imageUrl; // Path or URL to stored image

    private String extractedText;

    private String verifiedText;

    private Boolean verifiedByUser = false;

    private Boolean processedForTraining = false;

    private String doctorName;

    private LocalDateTime uploadDate;

    public void ensureUploadDate() {
        if (uploadDate == null) {
            uploadDate = LocalDateTime.now();
        }
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }
    public String getExtractedText() { return extractedText; }
    public void setExtractedText(String extractedText) { this.extractedText = extractedText; }
    public String getVerifiedText() { return verifiedText; }
    public void setVerifiedText(String verifiedText) { this.verifiedText = verifiedText; }
    public Boolean getVerifiedByUser() { return verifiedByUser; }
    public void setVerifiedByUser(Boolean verifiedByUser) { this.verifiedByUser = verifiedByUser; }
    public Boolean getProcessedForTraining() { return processedForTraining; }
    public void setProcessedForTraining(Boolean processedForTraining) { this.processedForTraining = processedForTraining; }
    public String getDoctorName() { return doctorName; }
    public void setDoctorName(String doctorName) { this.doctorName = doctorName; }
    public LocalDateTime getUploadDate() { return uploadDate; }
}
