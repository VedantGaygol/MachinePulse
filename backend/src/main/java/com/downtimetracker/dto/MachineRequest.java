package com.downtimetracker.dto;

import com.downtimetracker.entity.enums.MachineStatus;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class MachineRequest {

    @NotBlank(message = "Machine code is required")
    private String machineCode;

    @NotBlank(message = "Machine name is required")
    private String machineName;

    private String location;

    private MachineStatus status;
}
