package com.bandwidth.planner.controller;

import com.bandwidth.planner.dto.request.CreateAssignmentRequest;
import com.bandwidth.planner.dto.request.UpdateAssignmentRequest;
import com.bandwidth.planner.dto.response.AssignmentResponse;
import com.bandwidth.planner.service.AssignmentService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/assignments")
public class AssignmentController {

    private final AssignmentService service;

    public AssignmentController(AssignmentService service) {
        this.service = service;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public AssignmentResponse create(@Valid @RequestBody CreateAssignmentRequest request) {
        return service.create(request);
    }

    @PutMapping("/{id}")
    public AssignmentResponse update(@PathVariable String id, @Valid @RequestBody UpdateAssignmentRequest request) {
        return service.update(id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable String id) {
        service.delete(id);
    }
}
