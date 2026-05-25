package com.downtimetracker.repository;

import com.downtimetracker.entity.Machine;
import com.downtimetracker.entity.enums.MachineStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface MachineRepository extends JpaRepository<Machine, Long> {

    Optional<Machine> findByMachineCode(String machineCode);

    List<Machine> findByStatus(MachineStatus status);

    long countByStatus(MachineStatus status);

    boolean existsByMachineCode(String machineCode);
}
