package com.downtimetracker.controller;

import com.downtimetracker.dto.DowntimeRequest;
import com.downtimetracker.dto.DowntimeResponse;
import com.downtimetracker.service.DowntimeService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/downtime")
@RequiredArgsConstructor
public class DowntimeController {

    private final DowntimeService downtimeService;

    @PostMapping
    public ResponseEntity<DowntimeResponse> logDowntime(@Valid @RequestBody DowntimeRequest request) {
        String userEmail = SecurityContextHolder.getContext().getAuthentication().getName();
        DowntimeResponse response = downtimeService.logDowntime(request, userEmail);
        return ResponseEntity.ok(response);
    }

    @PutMapping("/{id}/resolve")
    public ResponseEntity<DowntimeResponse> resolveDowntime(@PathVariable Long id) {
        DowntimeResponse response = downtimeService.resolveDowntime(id);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/open")
    public ResponseEntity<List<DowntimeResponse>> getOpenDowntimes() {
        List<DowntimeResponse> responses = downtimeService.getOpenDowntimes();
        return ResponseEntity.ok(responses);
    }

    @GetMapping
    public ResponseEntity<List<DowntimeResponse>> getFilteredDowntimes(
            @RequestParam(required = false) Long machineId,
            @RequestParam(required = false) String shift,
            @RequestParam(required = false) String from,
            @RequestParam(required = false) String to) {

        LocalDateTime fromDate = (from != null) ? LocalDateTime.parse(from) : null;
        LocalDateTime toDate = (to != null) ? LocalDateTime.parse(to) : null;

        List<DowntimeResponse> responses = downtimeService.getFilteredDowntimes(machineId, shift, fromDate, toDate);
        return ResponseEntity.ok(responses);
    }
}
