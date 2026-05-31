package com.bandwidth.planner.controller;

import com.bandwidth.planner.dto.request.FeasibilityRequest;
import com.bandwidth.planner.dto.response.FeasibilityResponse;
import com.bandwidth.planner.service.FeasibilityService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/feasibility")
public class FeasibilityController {

    private final FeasibilityService service;

    public FeasibilityController(FeasibilityService service) {
        this.service = service;
    }

    @PostMapping
    public FeasibilityResponse assess(@Valid @RequestBody FeasibilityRequest request) {
        return service.assess(request);
    }
}
