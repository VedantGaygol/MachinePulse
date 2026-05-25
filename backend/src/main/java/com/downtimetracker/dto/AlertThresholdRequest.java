package com.downtimetracker.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class AlertThresholdRequest {

    @NotNull(message = "Machine ID is required")
    private Long machineId;

    private Integer maxDowntimePerWeek;

    private Integer maxBreakdownsPerWeek;

    @NotBlank(message = "Alert email is required")
    @Email(message = "Must be a valid email address")
    private String alertEmail;
}
