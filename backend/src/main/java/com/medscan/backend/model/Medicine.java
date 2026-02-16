package com.medscan.backend.model;

import lombok.Data;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;

@Data
@Document(collection = "medicines")
public class Medicine {

    // Getters and Setters
    @Id
    private Long id;

    private String name;

    private String manufacturer;

    private MedicineType type;

    private String dosageStrength;

    private String description;

    private LocalDateTime createdAt;

    public void ensureCreatedAt() {
        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }
    }

    public enum MedicineType {
        TABLET, SYRUP, INJECTION, DROPS, OTHER
    }

}
