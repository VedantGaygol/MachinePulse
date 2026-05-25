package com.downtimetracker.dto;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class MachineResponse {

    private Long id;
    private String machineCode;
    private String machineName;
    private String location;
    private String status;
    private LocalDateTime createdAt;
}
