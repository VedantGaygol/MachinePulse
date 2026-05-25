package com.downtimetracker.service;

import com.downtimetracker.dto.AlertLogResponse;
import com.downtimetracker.dto.AlertThresholdRequest;
import com.downtimetracker.dto.AlertThresholdResponse;
import com.downtimetracker.entity.AlertLog;
import com.downtimetracker.entity.AlertThreshold;
import com.downtimetracker.entity.Machine;
import com.downtimetracker.repository.AlertLogRepository;
import com.downtimetracker.repository.AlertThresholdRepository;
import com.downtimetracker.repository.DowntimeLogRepository;
import com.downtimetracker.repository.MachineRepository;
import com.downtimetracker.repository.UserRepository;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.temporal.TemporalAdjusters;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class AlertService {

    private final AlertThresholdRepository alertThresholdRepository;
    private final AlertLogRepository alertLogRepository;
    private final MachineRepository machineRepository;
    private final DowntimeLogRepository downtimeLogRepository;
    private final UserRepository userRepository;
    private final JavaMailSender javaMailSender;

    /**
     * Create or update an alert threshold for a machine.
     */
    @Transactional
    public AlertThresholdResponse setThreshold(AlertThresholdRequest request) {
        Machine machine = machineRepository.findById(request.getMachineId())
                .orElseThrow(() -> new RuntimeException(
                        "Machine not found with id: " + request.getMachineId()));

        Optional<AlertThreshold> existingOpt = alertThresholdRepository
                .findByMachineId(request.getMachineId());

        AlertThreshold threshold;
        if (existingOpt.isPresent()) {
            threshold = existingOpt.get();
            threshold.setMaxDowntimePerWeek(request.getMaxDowntimePerWeek());
            threshold.setMaxBreakdownsPerWeek(request.getMaxBreakdownsPerWeek());
            threshold.setAlertEmail(request.getAlertEmail());
        } else {
            threshold = AlertThreshold.builder()
                    .machine(machine)
                    .maxDowntimePerWeek(request.getMaxDowntimePerWeek())
                    .maxBreakdownsPerWeek(request.getMaxBreakdownsPerWeek())
                    .alertEmail(request.getAlertEmail())
                    .build();
        }

        AlertThreshold saved = alertThresholdRepository.save(threshold);
        return mapThresholdToResponse(saved);
    }

    /**
     * Get all alert logs ordered by most recent first.
     */
    public List<AlertLogResponse> getAlertLogs() {
        return alertLogRepository.findAllByOrderBySentAtDesc()
                .stream()
                .map(this::mapLogToResponse)
                .collect(Collectors.toList());
    }

    /**
     * Check if a machine's downtime/breakdowns exceed its threshold this week,
     * and send an alert email if so (max one alert per machine per day).
     */
    @Transactional
    public void checkAndSendAlerts(Long machineId) {
        Optional<AlertThreshold> thresholdOpt = alertThresholdRepository.findByMachineId(machineId);
        if (thresholdOpt.isEmpty()) {
            return;
        }

        AlertThreshold threshold = thresholdOpt.get();
        Machine machine = threshold.getMachine();

        // Calculate ISO week boundaries (Monday 00:00 to Sunday 23:59:59)
        LocalDate today = LocalDate.now();
        LocalDateTime weekStart = today.with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY))
                .atStartOfDay();
        LocalDateTime weekEnd = today.with(TemporalAdjusters.nextOrSame(DayOfWeek.SUNDAY))
                .atTime(LocalTime.of(23, 59, 59));

        // Query breakdown count and downtime sum for this week
        long breakdownCount = downtimeLogRepository
                .countBreakdownsForMachineThisWeek(machineId, weekStart, weekEnd);
        long totalDowntimeMinutes = downtimeLogRepository
                .sumDowntimeMinutesForMachineThisWeek(machineId, weekStart, weekEnd);

        // Determine which thresholds are exceeded
        boolean breakdownsExceeded = threshold.getMaxBreakdownsPerWeek() != null
                && breakdownCount > threshold.getMaxBreakdownsPerWeek();
        boolean downtimeExceeded = threshold.getMaxDowntimePerWeek() != null
                && totalDowntimeMinutes > threshold.getMaxDowntimePerWeek();

        if (!breakdownsExceeded && !downtimeExceeded) {
            return;
        }

        // Check if alert was already sent today (daily dedup)
        LocalDateTime startOfToday = LocalDate.now().atStartOfDay();
        boolean alreadySentToday = alertLogRepository
                .existsByMachineIdAndSentAtAfter(machineId, startOfToday);
        if (alreadySentToday) {
            log.debug("Alert already sent today for machine {}", machineId);
            return;
        }

        // Build alert details
        String alertType = breakdownsExceeded && downtimeExceeded
                ? "BREAKDOWNS_AND_DOWNTIME_EXCEEDED"
                : breakdownsExceeded ? "BREAKDOWNS_EXCEEDED" : "DOWNTIME_EXCEEDED";

        String message = buildAlertMessage(machine, alertType,
                breakdownCount, totalDowntimeMinutes, threshold);

        // Attempt email delivery
        String subject = "⚠ Alert: " + machine.getMachineName()
                + " (" + machine.getMachineCode() + ") – Threshold Exceeded";
        sendAlertEmail(threshold.getAlertEmail(), subject, message);

        // Persist the alert log regardless of email delivery success
        AlertLog alertLog = AlertLog.builder()
                .machine(machine)
                .alertType(alertType)
                .message(message)
                .build();
        alertLogRepository.save(alertLog);

        log.info("Alert saved for machine {} – type: {}", machineId, alertType);
    }

    // ───────────────────────── Private helpers ──────────────────────────

    private String buildAlertMessage(Machine machine, String alertType,
                                     long breakdownCount, long totalDowntimeMinutes,
                                     AlertThreshold threshold) {
        StringBuilder sb = new StringBuilder();
        sb.append("Machine: ").append(machine.getMachineName())
                .append(" (").append(machine.getMachineCode()).append(")\n");
        sb.append("Alert Type: ").append(alertType).append("\n");

        if (alertType.contains("BREAKDOWNS")) {
            sb.append("Breakdowns this week: ").append(breakdownCount)
                    .append(" (limit: ").append(threshold.getMaxBreakdownsPerWeek()).append(")\n");
        }
        if (alertType.contains("DOWNTIME")) {
            sb.append("Total downtime this week: ").append(totalDowntimeMinutes)
                    .append(" min (limit: ").append(threshold.getMaxDowntimePerWeek()).append(" min)\n");
        }

        return sb.toString();
    }

    private void sendAlertEmail(String to, String subject, String body) {
        try {
            MimeMessage mimeMessage = javaMailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(mimeMessage, true, "UTF-8");
            helper.setTo(to);
            helper.setSubject(subject);
            helper.setText(
                    "<html><body>"
                            + "<h2 style='color:#d9534f;'>⚠ Machine Downtime Alert</h2>"
                            + "<pre>" + body + "</pre>"
                            + "</body></html>",
                    true
            );
            javaMailSender.send(mimeMessage);
            log.info("Alert email sent to {}", to);
        } catch (MessagingException e) {
            log.error("Failed to build alert email for {}: {}", to, e.getMessage());
        } catch (Exception e) {
            log.warn("Could not send alert email (SMTP may not be configured): {}", e.getMessage());
        }
    }

    private AlertThresholdResponse mapThresholdToResponse(AlertThreshold t) {
        Machine m = t.getMachine();
        return AlertThresholdResponse.builder()
                .id(t.getId())
                .machineId(m.getId())
                .machineCode(m.getMachineCode())
                .machineName(m.getMachineName())
                .maxDowntimePerWeek(t.getMaxDowntimePerWeek())
                .maxBreakdownsPerWeek(t.getMaxBreakdownsPerWeek())
                .alertEmail(t.getAlertEmail())
                .build();
    }

    private AlertLogResponse mapLogToResponse(AlertLog al) {
        Machine m = al.getMachine();
        return AlertLogResponse.builder()
                .id(al.getId())
                .machineId(m.getId())
                .machineCode(m.getMachineCode())
                .machineName(m.getMachineName())
                .alertType(al.getAlertType())
                .message(al.getMessage())
                .sentAt(al.getSentAt())
                .build();
    }
}
