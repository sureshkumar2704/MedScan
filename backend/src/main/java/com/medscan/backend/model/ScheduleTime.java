package com.medscan.backend.model;

import java.time.LocalTime;

public class ScheduleTime {

    private LocalTime scheduledTime;

    // Getters and Setters
    public LocalTime getScheduledTime() { return scheduledTime; }
    public void setScheduledTime(LocalTime scheduledTime) { this.scheduledTime = scheduledTime; }
}
