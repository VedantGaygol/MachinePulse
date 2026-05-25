package com.downtimetracker.repository;

import com.downtimetracker.entity.AlertThreshold;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface AlertThresholdRepository extends JpaRepository<AlertThreshold, Long> {

    Optional<AlertThreshold> findByMachineId(Long machineId);

    boolean existsByMachineId(Long machineId);
}
