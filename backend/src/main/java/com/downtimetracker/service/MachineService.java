package com.downtimetracker.service;

import com.downtimetracker.dto.MachineRequest;
import com.downtimetracker.dto.MachineResponse;
import com.downtimetracker.entity.Machine;
import com.downtimetracker.entity.enums.MachineStatus;
import com.downtimetracker.repository.MachineRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class MachineService {

    private final MachineRepository machineRepository;

    @Transactional(readOnly = true)
    public List<MachineResponse> getAllMachines() {
        return machineRepository.findAll()
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public MachineResponse getMachineById(Long id) {
        Machine machine = machineRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Machine not found with id: " + id));
        return mapToResponse(machine);
    }

    @Transactional
    public MachineResponse addMachine(MachineRequest request) {
        if (machineRepository.existsByMachineCode(request.getMachineCode())) {
            throw new RuntimeException("Machine with code '" + request.getMachineCode() + "' already exists");
        }

        Machine machine = Machine.builder()
                .machineCode(request.getMachineCode())
                .machineName(request.getMachineName())
                .location(request.getLocation())
                .status(request.getStatus() != null ? request.getStatus() : MachineStatus.RUNNING)
                .build();

        Machine saved = machineRepository.save(machine);
        return mapToResponse(saved);
    }

    @Transactional
    public MachineResponse updateMachine(Long id, MachineRequest request) {
        Machine machine = machineRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Machine not found with id: " + id));

        machine.setMachineCode(request.getMachineCode());
        machine.setMachineName(request.getMachineName());
        machine.setLocation(request.getLocation());
        if (request.getStatus() != null) {
            machine.setStatus(request.getStatus());
        }

        Machine updated = machineRepository.save(machine);
        return mapToResponse(updated);
    }

    @Transactional
    public void deleteMachine(Long id) {
        Machine machine = machineRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Machine not found with id: " + id));
        machineRepository.delete(machine);
    }

    private MachineResponse mapToResponse(Machine machine) {
        return MachineResponse.builder()
                .id(machine.getId())
                .machineCode(machine.getMachineCode())
                .machineName(machine.getMachineName())
                .location(machine.getLocation())
                .status(machine.getStatus().name())
                .createdAt(machine.getCreatedAt())
                .build();
    }
}
