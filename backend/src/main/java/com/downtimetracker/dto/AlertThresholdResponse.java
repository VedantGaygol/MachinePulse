package com.downtimetracker.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class AlertThresholdResponse {

    private Long id;
    private Long machineId;
    private String machineCode;
    private String machineName;
    private Integer maxDowntimePerWeek;
    private Integer maxBreakdownsPerWeek;
    private String alertEmail;
}
