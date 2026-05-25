package com.downtimetracker.dto;

import com.downtimetracker.entity.enums.ReasonCategory;
import com.downtimetracker.entity.enums.Shift;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class DowntimeRequest {

    @NotNull(message = "Machine ID is required")
    private Long machineId;

    @NotBlank(message = "Reason is required")
    private String reason;

    @NotNull(message = "Reason category is required")
    private ReasonCategory reasonCategory;

    @NotNull(message = "Shift is required")
    private Shift shift;
}
