package com.bandwidth.planner.controller;

import com.bandwidth.planner.dto.request.UpdateCapacityReserveRequest;
import com.bandwidth.planner.dto.response.CapacityReserveResponse;
import com.bandwidth.planner.service.CapacityReserveService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/capacity-reserve")
public class CapacityReserveController {

    private final CapacityReserveService capacityReserveService;

    public CapacityReserveController(CapacityReserveService capacityReserveService) {
        this.capacityReserveService = capacityReserveService;
    }

    @GetMapping
    public ResponseEntity<CapacityReserveResponse> getReserve() {
        return ResponseEntity.ok(capacityReserveService.getReserve());
    }

    @PutMapping
    public ResponseEntity<CapacityReserveResponse> updateReserve(
            @Valid @RequestBody UpdateCapacityReserveRequest request) {
        return ResponseEntity.ok(capacityReserveService.updateReserve(request.reservePercentage()));
    }
}
