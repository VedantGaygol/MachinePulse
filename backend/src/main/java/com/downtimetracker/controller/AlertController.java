package com.downtimetracker.controller;

import com.downtimetracker.dto.AlertLogResponse;
import com.downtimetracker.dto.AlertThresholdRequest;
import com.downtimetracker.dto.AlertThresholdResponse;
import com.downtimetracker.service.AlertService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/alerts")
@RequiredArgsConstructor
public class AlertController {

    private final AlertService alertService;

    /**
     * Create or update an alert threshold for a machine.
     * Only MANAGER role can set thresholds.
     */
    @PostMapping("/threshold")
    @PreAuthorize("hasRole('MANAGER')")
    public ResponseEntity<AlertThresholdResponse> setThreshold(
            @Valid @RequestBody AlertThresholdRequest request) {
        AlertThresholdResponse response = alertService.setThreshold(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    /**
     * Get all alert logs ordered by most recent first.
     * SUPERVISOR and MANAGER roles can view logs.
     */
    @GetMapping("/logs")
    @PreAuthorize("hasAnyRole('SUPERVISOR','MANAGER')")
    public ResponseEntity<List<AlertLogResponse>> getAlertLogs() {
        List<AlertLogResponse> logs = alertService.getAlertLogs();
        return ResponseEntity.ok(logs);
    }
}
