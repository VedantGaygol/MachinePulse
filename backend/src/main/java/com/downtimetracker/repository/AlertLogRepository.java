package com.downtimetracker.repository;

import com.downtimetracker.entity.AlertLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface AlertLogRepository extends JpaRepository<AlertLog, Long> {

    List<AlertLog> findAllByOrderBySentAtDesc();

    /**
     * Check if an alert was already sent for a machine today (daily dedup).
     * Usage: existsByMachineIdAndSentAtAfter(machineId, startOfToday)
     */
    boolean existsByMachineIdAndSentAtAfter(Long machineId, LocalDateTime after);
}
