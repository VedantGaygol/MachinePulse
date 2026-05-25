package com.downtimetracker.scheduler;

import com.downtimetracker.entity.User;
import com.downtimetracker.entity.enums.Role;
import com.downtimetracker.repository.DowntimeLogRepository;
import com.downtimetracker.repository.UserRepository;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Component
@RequiredArgsConstructor
@Slf4j
public class DailySummaryScheduler {

    private final DowntimeLogRepository downtimeLogRepository;
    private final UserRepository userRepository;
    private final JavaMailSender javaMailSender;

    /**
     * Runs every day at 08:00 AM.
     * Sends a summary email of yesterday's downtime to all supervisors and managers.
     */
    @Scheduled(cron = "0 0 8 * * *")
    public void sendDailySummary() {
        log.info("Starting daily downtime summary job...");

        // Yesterday's time boundaries
        LocalDate yesterday = LocalDate.now().minusDays(1);
        LocalDateTime yesterdayStart = yesterday.atStartOfDay();
        LocalDateTime yesterdayEnd = yesterday.atTime(LocalTime.of(23, 59, 59));

        // Aggregate metrics
        long machinesDown = downtimeLogRepository
                .countDistinctMachinesDown(yesterdayStart, yesterdayEnd);
        long totalDowntimeMinutes = downtimeLogRepository
                .sumDowntimeMinutes(yesterdayStart, yesterdayEnd);

        // Top 3 machines by downtime
        List<Object[]> topMachines = downtimeLogRepository
                .findTotalDowntimeByMachine(yesterdayStart, yesterdayEnd);
        List<Object[]> top3 = topMachines.stream().limit(3).toList();

        // Build HTML email body
        String dateFormatted = yesterday.format(DateTimeFormatter.ofPattern("EEEE, MMMM d, yyyy"));
        String htmlBody = buildHtmlBody(dateFormatted, machinesDown, totalDowntimeMinutes, top3);

        // Find supervisors and managers
        List<User> recipients = userRepository.findByRoleIn(
                List.of(Role.SUPERVISOR, Role.MANAGER));

        if (recipients.isEmpty()) {
            log.warn("No supervisors or managers found to receive daily summary.");
            return;
        }

        // Send to each recipient
        String subject = "📊 Daily Downtime Summary – " + dateFormatted;
        int successCount = 0;
        for (User user : recipients) {
            try {
                sendHtmlEmail(user.getEmail(), subject, htmlBody);
                successCount++;
            } catch (Exception e) {
                log.warn("Failed to send daily summary to {}: {}", user.getEmail(), e.getMessage());
            }
        }

        log.info("Daily summary job completed. Sent to {}/{} recipients. "
                        + "Machines down: {}, Total downtime: {} min",
                successCount, recipients.size(), machinesDown, totalDowntimeMinutes);
    }

    // ───────────────────────── Private helpers ──────────────────────────

    private String buildHtmlBody(String date, long machinesDown,
                                 long totalDowntimeMinutes, List<Object[]> top3) {
        StringBuilder sb = new StringBuilder();
        sb.append("<html><body style='font-family: Arial, sans-serif;'>");
        sb.append("<h2 style='color:#333;'>📊 Daily Downtime Summary</h2>");
        sb.append("<p style='color:#666;'>Report for: <strong>").append(date).append("</strong></p>");
        sb.append("<hr/>");

        sb.append("<table style='border-collapse:collapse; width:100%; max-width:500px;'>");
        sb.append("<tr><td style='padding:8px; border:1px solid #ddd;'><strong>Machines Affected</strong></td>");
        sb.append("<td style='padding:8px; border:1px solid #ddd;'>").append(machinesDown).append("</td></tr>");
        sb.append("<tr><td style='padding:8px; border:1px solid #ddd;'><strong>Total Downtime</strong></td>");
        sb.append("<td style='padding:8px; border:1px solid #ddd;'>").append(totalDowntimeMinutes).append(" minutes</td></tr>");
        sb.append("</table>");

        if (!top3.isEmpty()) {
            sb.append("<h3 style='margin-top:20px;'>Top Machines by Downtime</h3>");
            sb.append("<table style='border-collapse:collapse; width:100%; max-width:600px;'>");
            sb.append("<tr style='background-color:#f5f5f5;'>");
            sb.append("<th style='padding:8px; border:1px solid #ddd; text-align:left;'>#</th>");
            sb.append("<th style='padding:8px; border:1px solid #ddd; text-align:left;'>Machine</th>");
            sb.append("<th style='padding:8px; border:1px solid #ddd; text-align:left;'>Code</th>");
            sb.append("<th style='padding:8px; border:1px solid #ddd; text-align:right;'>Downtime (min)</th>");
            sb.append("</tr>");

            int rank = 1;
            for (Object[] row : top3) {
                // row: [machineId, machineName, machineCode, totalMinutes]
                String machineName = (String) row[1];
                String machineCode = (String) row[2];
                long minutes = ((Number) row[3]).longValue();

                sb.append("<tr>");
                sb.append("<td style='padding:8px; border:1px solid #ddd;'>").append(rank++).append("</td>");
                sb.append("<td style='padding:8px; border:1px solid #ddd;'>").append(machineName).append("</td>");
                sb.append("<td style='padding:8px; border:1px solid #ddd;'>").append(machineCode).append("</td>");
                sb.append("<td style='padding:8px; border:1px solid #ddd; text-align:right;'>").append(minutes).append("</td>");
                sb.append("</tr>");
            }
            sb.append("</table>");
        }

        sb.append("<hr/>");
        sb.append("<p style='color:#999; font-size:12px;'>This is an automated report from the Machine Downtime Tracker.</p>");
        sb.append("</body></html>");

        return sb.toString();
    }

    private void sendHtmlEmail(String to, String subject, String htmlBody) {
        try {
            MimeMessage mimeMessage = javaMailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(mimeMessage, true, "UTF-8");
            helper.setTo(to);
            helper.setSubject(subject);
            helper.setText(htmlBody, true);
            javaMailSender.send(mimeMessage);
        } catch (MessagingException e) {
            log.error("Failed to build daily summary email for {}: {}", to, e.getMessage());
        } catch (Exception e) {
            log.warn("Could not send daily summary email (SMTP may not be configured): {}", e.getMessage());
        }
    }
}
