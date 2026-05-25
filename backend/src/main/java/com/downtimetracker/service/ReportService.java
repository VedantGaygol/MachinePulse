package com.downtimetracker.service;

import com.downtimetracker.dto.MachineDowntimeReport;
import com.downtimetracker.dto.ReasonCategoryReport;
import com.downtimetracker.dto.ShiftDowntimeReport;
import com.downtimetracker.dto.WeeklySummaryReport;
import com.downtimetracker.repository.DowntimeLogRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.temporal.TemporalAdjusters;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ReportService {

    private final DowntimeLogRepository downtimeLogRepository;

    public List<MachineDowntimeReport> getDowntimeByMachine(LocalDateTime from, LocalDateTime to) {
        List<Object[]> results = downtimeLogRepository.findTotalDowntimeByMachine(from, to);
        return results.stream()
                .map(row -> new MachineDowntimeReport(
                        (Long) row[0],
                        (String) row[1],
                        (String) row[2],
                        ((Number) row[3]).longValue()
                ))
                .collect(Collectors.toList());
    }

    public List<ShiftDowntimeReport> getDowntimeByShift(LocalDateTime from, LocalDateTime to) {
        List<Object[]> results = downtimeLogRepository.findTotalDowntimeByShift(from, to);
        return results.stream()
                .map(row -> new ShiftDowntimeReport(
                        row[0].toString(),
                        ((Number) row[1]).longValue()
                ))
                .collect(Collectors.toList());
    }

    public List<ReasonCategoryReport> getTopReasons() {
        List<Object[]> results = downtimeLogRepository.findTopReasonCategories();
        return results.stream()
                .limit(5)
                .map(row -> new ReasonCategoryReport(
                        row[0].toString(),
                        ((Number) row[1]).longValue()
                ))
                .collect(Collectors.toList());
    }

    public List<WeeklySummaryReport> getWeeklySummary() {
        LocalDate today = LocalDate.now();
        LocalDateTime weekStart = today.with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY))
                .atStartOfDay();
        LocalDateTime weekEnd = today.with(TemporalAdjusters.nextOrSame(DayOfWeek.SUNDAY))
                .atTime(LocalTime.MAX);

        List<Object[]> results = downtimeLogRepository.findWeeklySummary(weekStart, weekEnd);
        return results.stream()
                .map(row -> new WeeklySummaryReport(
                        (Long) row[0],
                        (String) row[1],
                        (String) row[2],
                        ((Number) row[3]).longValue(),
                        ((Number) row[4]).longValue()
                ))
                .collect(Collectors.toList());
    }
}
