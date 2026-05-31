package com.bandwidth.planner.controller;

import com.bandwidth.planner.dto.request.CreateComponentRequest;
import com.bandwidth.planner.dto.request.UpdateComponentRequest;
import com.bandwidth.planner.dto.response.ComponentResponse;
import com.bandwidth.planner.mapper.ComponentMapper;
import com.bandwidth.planner.service.ComponentService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/components")
public class ComponentController {

    private final ComponentService service;

    public ComponentController(ComponentService service) {
        this.service = service;
    }

    @GetMapping
    public List<ComponentResponse> list() {
        return service.findAll().stream().map(ComponentMapper::toResponse).toList();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ComponentResponse create(@Valid @RequestBody CreateComponentRequest request) {
        return ComponentMapper.toResponse(service.create(request));
    }

    @PutMapping("/{id}")
    public ComponentResponse update(@PathVariable String id, @Valid @RequestBody UpdateComponentRequest request) {
        return ComponentMapper.toResponse(service.update(id, request));
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable String id) {
        service.delete(id);
    }
}
