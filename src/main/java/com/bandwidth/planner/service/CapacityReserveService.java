package com.bandwidth.planner.service;

import com.bandwidth.planner.dto.response.CapacityReserveResponse;
import com.bandwidth.planner.entity.CapacityReserveConfiguration;
import com.bandwidth.planner.exception.ResourceNotFoundException;
import com.bandwidth.planner.repository.CapacityReserveRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class CapacityReserveService {

    private final CapacityReserveRepository reserveRepo;

    public CapacityReserveService(CapacityReserveRepository reserveRepo) {
        this.reserveRepo = reserveRepo;
    }

    @Transactional(readOnly = true)
    public CapacityReserveResponse getReserve() {
        CapacityReserveConfiguration config = loadSingleton();
        return toResponse(config);
    }

    @Transactional(readOnly = true)
    public int getReservePercentage() {
        return loadSingleton().getReservePercentage();
    }

    public CapacityReserveResponse updateReserve(int reservePercentage) {
        CapacityReserveConfiguration config = loadSingleton();
        config.setReservePercentage(reservePercentage);
        config = reserveRepo.save(config);
        return toResponse(config);
    }

    private CapacityReserveConfiguration loadSingleton() {
        return reserveRepo.findById("singleton")
                .orElseThrow(() -> new ResourceNotFoundException("Capacity reserve configuration not found"));
    }

    private CapacityReserveResponse toResponse(CapacityReserveConfiguration config) {
        return new CapacityReserveResponse(
                config.getReservePercentage(),
                config.getUpdatedAt().toString()
        );
    }
}
