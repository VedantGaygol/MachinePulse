package com.downtimetracker.repository;

import com.downtimetracker.entity.DowntimeLog;
import com.downtimetracker.entity.enums.DowntimeStatus;
import com.downtimetracker.entity.enums.Shift;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface DowntimeLogRepository extends JpaRepository<DowntimeLog, Long> {

    // --- Filtered queries ---

    List<DowntimeLog> findByStatus(DowntimeStatus status);

    List<DowntimeLog> findByMachineIdAndStartTimeBetween(
            Long machineId, LocalDateTime from, LocalDateTime to);

    List<DowntimeLog> findByShiftAndStartTimeBetween(
            Shift shift, LocalDateTime from, LocalDateTime to);

    List<DowntimeLog> findByStartTimeBetween(
            LocalDateTime from, LocalDateTime to);

    // --- Report: Total downtime per machine in date range ---
    @Query("SELECT d.machine.id, d.machine.machineName, d.machine.machineCode, " +
           "COALESCE(SUM(d.durationMinutes), 0) " +
           "FROM DowntimeLog d " +
           "WHERE d.startTime BETWEEN :from AND :to " +
           "AND d.status = 'RESOLVED' " +
           "GROUP BY d.machine.id, d.machine.machineName, d.machine.machineCode " +
           "ORDER BY COALESCE(SUM(d.durationMinutes), 0) DESC")
    List<Object[]> findTotalDowntimeByMachine(
            @Param("from") LocalDateTime from,
            @Param("to") LocalDateTime to);

    // --- Report: Total downtime per shift in date range ---
    @Query("SELECT d.shift, COALESCE(SUM(d.durationMinutes), 0) " +
           "FROM DowntimeLog d " +
           "WHERE d.startTime BETWEEN :from AND :to " +
           "AND d.status = 'RESOLVED' " +
           "GROUP BY d.shift")
    List<Object[]> findTotalDowntimeByShift(
            @Param("from") LocalDateTime from,
            @Param("to") LocalDateTime to);

    // --- Report: Top reason categories ---
    @Query("SELECT d.reasonCategory, COUNT(d) " +
           "FROM DowntimeLog d " +
           "GROUP BY d.reasonCategory " +
           "ORDER BY COUNT(d) DESC")
    List<Object[]> findTopReasonCategories();

    // --- Report: Weekly summary per machine (current week) ---
    @Query("SELECT d.machine.id, d.machine.machineName, d.machine.machineCode, " +
           "COUNT(d), COALESCE(SUM(d.durationMinutes), 0) " +
           "FROM DowntimeLog d " +
           "WHERE d.startTime BETWEEN :weekStart AND :weekEnd " +
           "GROUP BY d.machine.id, d.machine.machineName, d.machine.machineCode " +
           "ORDER BY COALESCE(SUM(d.durationMinutes), 0) DESC")
    List<Object[]> findWeeklySummary(
            @Param("weekStart") LocalDateTime weekStart,
            @Param("weekEnd") LocalDateTime weekEnd);

    // --- Alert engine: count breakdowns this week for a machine ---
    @Query("SELECT COUNT(d) FROM DowntimeLog d " +
           "WHERE d.machine.id = :machineId " +
           "AND d.startTime BETWEEN :weekStart AND :weekEnd")
    long countBreakdownsForMachineThisWeek(
            @Param("machineId") Long machineId,
            @Param("weekStart") LocalDateTime weekStart,
            @Param("weekEnd") LocalDateTime weekEnd);

    // --- Alert engine: total downtime this week for a machine ---
    @Query("SELECT COALESCE(SUM(d.durationMinutes), 0) FROM DowntimeLog d " +
           "WHERE d.machine.id = :machineId " +
           "AND d.startTime BETWEEN :weekStart AND :weekEnd " +
           "AND d.status = 'RESOLVED'")
    long sumDowntimeMinutesForMachineThisWeek(
            @Param("machineId") Long machineId,
            @Param("weekStart") LocalDateTime weekStart,
            @Param("weekEnd") LocalDateTime weekEnd);

    // --- Daily summary: machines down yesterday ---
    @Query("SELECT COUNT(DISTINCT d.machine.id) FROM DowntimeLog d " +
           "WHERE d.startTime BETWEEN :from AND :to")
    long countDistinctMachinesDown(
            @Param("from") LocalDateTime from,
            @Param("to") LocalDateTime to);

    // --- Daily summary: total downtime yesterday ---
    @Query("SELECT COALESCE(SUM(d.durationMinutes), 0) FROM DowntimeLog d " +
           "WHERE d.startTime BETWEEN :from AND :to " +
           "AND d.status = 'RESOLVED'")
    long sumDowntimeMinutes(
            @Param("from") LocalDateTime from,
            @Param("to") LocalDateTime to);

    // --- Dashboard: today's total downtime ---
    @Query("SELECT COALESCE(SUM(d.durationMinutes), 0) FROM DowntimeLog d " +
           "WHERE d.startTime >= :todayStart AND d.status = 'RESOLVED'")
    long sumTodayDowntimeMinutes(@Param("todayStart") LocalDateTime todayStart);

    // --- Dashboard: daily downtime trend (last 7 days) ---
    @Query("SELECT CAST(d.startTime AS date), COALESCE(SUM(d.durationMinutes), 0) " +
           "FROM DowntimeLog d " +
           "WHERE d.startTime BETWEEN :from AND :to " +
           "AND d.status = 'RESOLVED' " +
           "GROUP BY CAST(d.startTime AS date) " +
           "ORDER BY CAST(d.startTime AS date)")
    List<Object[]> findDailyDowntimeTrend(
            @Param("from") LocalDateTime from,
            @Param("to") LocalDateTime to);
}
