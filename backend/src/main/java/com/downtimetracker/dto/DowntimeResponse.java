package com.downtimetracker.dto;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class DowntimeResponse {

    private Long id;
    private Long machineId;
    private String machineCode;
    private String machineName;
    private String reportedByName;
    private String reason;
    private String reasonCategory;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private Integer durationMinutes;
    private String shift;
    private String status;
    private LocalDateTime createdAt;
}
