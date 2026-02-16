package com.medscan.backend.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Document(collection = "medication_schedules")
public class MedicationSchedule {

    @Id
    private Long id;

    private Long userId;

    private Long medicineId;

    // Embedded snapshot of medicine for easy reads in mobile UI.
    private Medicine medicine;

    private LocalDate startDate;

    private LocalDate endDate;

    private FrequencyType frequencyType;

    private Boolean isActive = true;

    // Dosage & Inventory
    private Double doseAmount; // e.g., 1.0 or 5.0

    private String doseUnit; // e.g., "Tablet", "ml", "mg"

    private Integer currentStock;

    private Integer initialStock;

    private List<ScheduleTime> scheduleTimes = new ArrayList<>();

    private LocalDateTime createdAt;

    public void ensureCreatedAt() {
        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }
    }

    public void addScheduleTime(ScheduleTime time) {
        scheduleTimes.add(time);
    }
    
    public void removeScheduleTime(ScheduleTime time) {
        scheduleTimes.remove(time);
    }

    public enum FrequencyType {
        DAILY, WEEKLY, AS_NEEDED, SPECIFIC_DAYS
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public Long getMedicineId() { return medicineId; }
    public void setMedicineId(Long medicineId) { this.medicineId = medicineId; }
    public Medicine getMedicine() { return medicine; }
    public void setMedicine(Medicine medicine) { this.medicine = medicine; }
    public LocalDate getStartDate() { return startDate; }
    public void setStartDate(LocalDate startDate) { this.startDate = startDate; }
    public LocalDate getEndDate() { return endDate; }
    public void setEndDate(LocalDate endDate) { this.endDate = endDate; }
    public FrequencyType getFrequencyType() { return frequencyType; }
    public void setFrequencyType(FrequencyType frequencyType) { this.frequencyType = frequencyType; }
    public Boolean getActive() { return isActive; }
    public void setActive(Boolean active) { isActive = active; }
    public List<ScheduleTime> getScheduleTimes() { return scheduleTimes; }
    public void setScheduleTimes(List<ScheduleTime> scheduleTimes) { this.scheduleTimes = scheduleTimes; }
    
    public Double getDoseAmount() { return doseAmount; }
    public void setDoseAmount(Double doseAmount) { this.doseAmount = doseAmount; }
    public String getDoseUnit() { return doseUnit; }
    public void setDoseUnit(String doseUnit) { this.doseUnit = doseUnit; }
    public Integer getCurrentStock() { return currentStock; }
    public void setCurrentStock(Integer currentStock) { this.currentStock = currentStock; }
    public Integer getInitialStock() { return initialStock; }
    public void setInitialStock(Integer initialStock) { this.initialStock = initialStock; }
}
