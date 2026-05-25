package com.downtimetracker.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class ShiftDowntimeReport {

    private String shift;
    private Long totalDowntimeMinutes;
}
