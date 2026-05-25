package com.downtimetracker.controller;

import com.downtimetracker.dto.MachineDowntimeReport;
import com.downtimetracker.dto.ReasonCategoryReport;
import com.downtimetracker.dto.ShiftDowntimeReport;
import com.downtimetracker.dto.WeeklySummaryReport;
import com.downtimetracker.service.ReportService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/reports")
@RequiredArgsConstructor
public class ReportController {

    private final ReportService reportService;

    @GetMapping("/by-machine")
    @PreAuthorize("hasAnyRole('SUPERVISOR','MANAGER')")
    public ResponseEntity<List<MachineDowntimeReport>> getDowntimeByMachine(
            @RequestParam String from,
            @RequestParam String to) {
        LocalDateTime fromDate = LocalDateTime.parse(from);
        LocalDateTime toDate = LocalDateTime.parse(to);
        List<MachineDowntimeReport> report = reportService.getDowntimeByMachine(fromDate, toDate);
        return ResponseEntity.ok(report);
    }

    @GetMapping("/by-shift")
    @PreAuthorize("hasAnyRole('SUPERVISOR','MANAGER')")
    public ResponseEntity<List<ShiftDowntimeReport>> getDowntimeByShift(
            @RequestParam String from,
            @RequestParam String to) {
        LocalDateTime fromDate = LocalDateTime.parse(from);
        LocalDateTime toDate = LocalDateTime.parse(to);
        List<ShiftDowntimeReport> report = reportService.getDowntimeByShift(fromDate, toDate);
        return ResponseEntity.ok(report);
    }

    @GetMapping("/top-reasons")
    @PreAuthorize("hasAnyRole('SUPERVISOR','MANAGER')")
    public ResponseEntity<List<ReasonCategoryReport>> getTopReasons() {
        List<ReasonCategoryReport> report = reportService.getTopReasons();
        return ResponseEntity.ok(report);
    }

    @GetMapping("/weekly-summary")
    @PreAuthorize("hasAnyRole('SUPERVISOR','MANAGER')")
    public ResponseEntity<List<WeeklySummaryReport>> getWeeklySummary() {
        List<WeeklySummaryReport> report = reportService.getWeeklySummary();
        return ResponseEntity.ok(report);
    }
}
