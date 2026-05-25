package com.downtimetracker.dto;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class AlertLogResponse {

    private Long id;
    private Long machineId;
    private String machineCode;
    private String machineName;
    private String alertType;
    private String message;
    private LocalDateTime sentAt;
}
