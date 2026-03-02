package com.bandwidth.planner.service;

import com.bandwidth.planner.dto.response.CapacityReserveResponse;
import com.bandwidth.planner.entity.CapacityReserveConfiguration;
import com.bandwidth.planner.exception.ResourceNotFoundException;
import com.bandwidth.planner.repository.CapacityReserveRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.Instant;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class CapacityReserveServiceTest {

    @Mock private CapacityReserveRepository reserveRepo;
    @InjectMocks private CapacityReserveService capacityReserveService;

    private CapacityReserveConfiguration config;

    @BeforeEach
    void setUp() {
        config = new CapacityReserveConfiguration("singleton", 20);
    }

    @Test
    void getReserve_returnsCurrentConfig() {
        when(reserveRepo.findById("singleton")).thenReturn(Optional.of(config));

        CapacityReserveResponse response = capacityReserveService.getReserve();

        assertEquals(20, response.reservePercentage());
    }

    @Test
    void getReservePercentage_returnsInt() {
        when(reserveRepo.findById("singleton")).thenReturn(Optional.of(config));

        int pct = capacityReserveService.getReservePercentage();

        assertEquals(20, pct);
    }

    @Test
    void updateReserve_persistsNewValue() {
        when(reserveRepo.findById("singleton")).thenReturn(Optional.of(config));
        when(reserveRepo.save(any())).thenAnswer(invocation -> {
            CapacityReserveConfiguration saved = invocation.getArgument(0);
            saved.setUpdatedAt(Instant.now());
            return saved;
        });

        CapacityReserveResponse response = capacityReserveService.updateReserve(25);

        assertEquals(25, response.reservePercentage());
    }

    @Test
    void getReserve_throwsWhenSingletonMissing() {
        when(reserveRepo.findById("singleton")).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> capacityReserveService.getReserve());
    }
}
