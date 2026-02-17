package com.bandwidth.planner.controller;

import com.bandwidth.planner.dto.request.CreateCITicketRequest;
import com.bandwidth.planner.dto.request.UpdateCITicketRequest;
import com.bandwidth.planner.dto.request.UpdateTicketStatusRequest;
import com.bandwidth.planner.dto.response.CITicketResponse;
import com.bandwidth.planner.mapper.CITicketMapper;
import com.bandwidth.planner.service.CITicketService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/ci-tickets")
public class CITicketController {

    private final CITicketService service;

    public CITicketController(CITicketService service) {
        this.service = service;
    }

    @GetMapping
    public List<CITicketResponse> list() {
        return service.findAll().stream().map(CITicketMapper::toResponse).toList();
    }

    @GetMapping("/{id}")
    public CITicketResponse get(@PathVariable String id) {
        return CITicketMapper.toResponse(service.findById(id));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public CITicketResponse create(@Valid @RequestBody CreateCITicketRequest request) {
        return CITicketMapper.toResponse(service.create(request));
    }

    @PutMapping("/{id}")
    public CITicketResponse update(@PathVariable String id, @Valid @RequestBody UpdateCITicketRequest request) {
        return CITicketMapper.toResponse(service.update(id, request));
    }

    @PatchMapping("/{id}/status")
    public CITicketResponse updateStatus(@PathVariable String id, @Valid @RequestBody UpdateTicketStatusRequest request) {
        return CITicketMapper.toResponse(service.transitionStatus(id, request.status()));
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable String id) {
        service.delete(id);
    }
}
