package com.downtimetracker.service;

import com.downtimetracker.dto.DowntimeRequest;
import com.downtimetracker.dto.DowntimeResponse;
import com.downtimetracker.entity.DowntimeLog;
import com.downtimetracker.entity.Machine;
import com.downtimetracker.entity.User;
import com.downtimetracker.entity.enums.DowntimeStatus;
import com.downtimetracker.entity.enums.MachineStatus;
import com.downtimetracker.entity.enums.Shift;
import com.downtimetracker.repository.DowntimeLogRepository;
import com.downtimetracker.repository.MachineRepository;
import com.downtimetracker.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class DowntimeService {

    private final DowntimeLogRepository downtimeLogRepository;
    private final MachineRepository machineRepository;
    private final UserRepository userRepository;
    private final AlertService alertService;

    @Transactional
    public DowntimeResponse logDowntime(DowntimeRequest request, String userEmail) {
        Machine machine = machineRepository.findById(request.getMachineId())
                .orElseThrow(() -> new RuntimeException("Machine not found with id: " + request.getMachineId()));

        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found with email: " + userEmail));

        DowntimeLog log = DowntimeLog.builder()
                .machine(machine)
                .reportedBy(user)
                .reason(request.getReason())
                .reasonCategory(request.getReasonCategory())
                .shift(request.getShift())
                .startTime(LocalDateTime.now())
                .status(DowntimeStatus.OPEN)
                .build();

        // Update machine status to DOWN
        machine.setStatus(MachineStatus.DOWN);
        machineRepository.save(machine);

        DowntimeLog saved = downtimeLogRepository.save(log);

        // Trigger threshold alert check after every new downtime log
        try {
            alertService.checkAndSendAlerts(machine.getId());
        } catch (Exception e) {
            log.warn("Alert check failed for machine {}: {}", machine.getId(), e.getMessage());
        }

        return mapToResponse(saved);
    }

    @Transactional
    public DowntimeResponse resolveDowntime(Long id) {
        DowntimeLog log = downtimeLogRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Downtime log not found with id: " + id));

        log.setEndTime(LocalDateTime.now());
        log.setDurationMinutes((int) ChronoUnit.MINUTES.between(log.getStartTime(), log.getEndTime()));
        log.setStatus(DowntimeStatus.RESOLVED);

        DowntimeLog saved = downtimeLogRepository.save(log);
        return mapToResponse(saved);
    }

    public List<DowntimeResponse> getOpenDowntimes() {
        return downtimeLogRepository.findByStatus(DowntimeStatus.OPEN)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public List<DowntimeResponse> getFilteredDowntimes(Long machineId, String shift,
                                                        LocalDateTime from, LocalDateTime to) {
        // Default date range: last 30 days if not specified
        if (from == null) {
            from = LocalDateTime.now().minusDays(30);
        }
        if (to == null) {
            to = LocalDateTime.now();
        }

        List<DowntimeLog> logs;

        if (machineId != null) {
            logs = downtimeLogRepository.findByMachineIdAndStartTimeBetween(machineId, from, to);
        } else if (shift != null && !shift.isBlank()) {
            Shift shiftEnum = Shift.valueOf(shift.toUpperCase());
            logs = downtimeLogRepository.findByShiftAndStartTimeBetween(shiftEnum, from, to);
        } else {
            logs = downtimeLogRepository.findByStartTimeBetween(from, to);
        }

        return logs.stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    private DowntimeResponse mapToResponse(DowntimeLog log) {
        return DowntimeResponse.builder()
                .id(log.getId())
                .machineId(log.getMachine().getId())
                .machineCode(log.getMachine().getMachineCode())
                .machineName(log.getMachine().getMachineName())
                .reportedByName(log.getReportedBy().getName())
                .reason(log.getReason())
                .reasonCategory(log.getReasonCategory().name())
                .startTime(log.getStartTime())
                .endTime(log.getEndTime())
                .durationMinutes(log.getDurationMinutes())
                .shift(log.getShift().name())
                .status(log.getStatus().name())
                .createdAt(log.getCreatedAt())
                .build();
    }
}
