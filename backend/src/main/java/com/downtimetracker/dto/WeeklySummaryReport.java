package com.downtimetracker.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class WeeklySummaryReport {

    private Long machineId;
    private String machineName;
    private String machineCode;
    private Long breakdownCount;
    private Long totalDowntimeMinutes;
}
