package com.bandwidth.planner.controller;

import com.bandwidth.planner.dto.request.CreateTicketCategoryRequest;
import com.bandwidth.planner.dto.request.UpdateTicketCategoryRequest;
import com.bandwidth.planner.dto.response.TicketCategoryResponse;
import com.bandwidth.planner.mapper.TicketCategoryMapper;
import com.bandwidth.planner.service.TicketCategoryService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/ticket-categories")
public class TicketCategoryController {

    private final TicketCategoryService service;

    public TicketCategoryController(TicketCategoryService service) {
        this.service = service;
    }

    @GetMapping
    public List<TicketCategoryResponse> list() {
        return service.findAll().stream().map(TicketCategoryMapper::toResponse).toList();
    }

    @GetMapping("/{id}")
    public TicketCategoryResponse get(@PathVariable String id) {
        return TicketCategoryMapper.toResponse(service.findById(id));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public TicketCategoryResponse create(@Valid @RequestBody CreateTicketCategoryRequest request) {
        return TicketCategoryMapper.toResponse(service.create(request));
    }

    @PutMapping("/{id}")
    public TicketCategoryResponse update(@PathVariable String id,
                                         @Valid @RequestBody UpdateTicketCategoryRequest request) {
        return TicketCategoryMapper.toResponse(service.update(id, request));
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable String id) {
        service.delete(id);
    }
}
