package com.bandwidth.planner.controller;

import com.bandwidth.planner.dto.request.ScenarioFeasibilityRequest;
import com.bandwidth.planner.dto.response.ScenarioResponse;
import com.bandwidth.planner.service.ScenarioService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/scenarios")
public class ScenarioController {

    private final ScenarioService scenarioService;

    public ScenarioController(ScenarioService scenarioService) {
        this.scenarioService = scenarioService;
    }

    @PostMapping("/feasibility")
    public ResponseEntity<ScenarioResponse> runScenario(
            @Valid @RequestBody ScenarioFeasibilityRequest request) {
        return ResponseEntity.ok(scenarioService.runScenario(request));
    }
}
