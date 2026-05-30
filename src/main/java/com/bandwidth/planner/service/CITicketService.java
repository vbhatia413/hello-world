package com.bandwidth.planner.service;

import com.bandwidth.planner.dto.request.CreateCITicketRequest;
import com.bandwidth.planner.dto.request.UpdateCITicketRequest;
import com.bandwidth.planner.entity.CITicket;
import com.bandwidth.planner.entity.CITicketComponent;
import com.bandwidth.planner.entity.Component;
import com.bandwidth.planner.entity.TicketCategory;
import com.bandwidth.planner.entity.enums.ComplexityFlag;
import com.bandwidth.planner.entity.enums.TicketStatus;
import com.bandwidth.planner.exception.InvalidStateTransitionException;
import com.bandwidth.planner.exception.ResourceNotFoundException;
import com.bandwidth.planner.repository.CITicketRepository;
import com.bandwidth.planner.repository.ComponentRepository;
import com.bandwidth.planner.repository.TicketCategoryRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.HashSet;
import java.util.List;

@Service
@Transactional
public class CITicketService {

    private final CITicketRepository ticketRepo;
    private final ComponentRepository componentRepo;
    private final TicketCategoryRepository categoryRepo;

    public CITicketService(CITicketRepository ticketRepo, ComponentRepository componentRepo,
                           TicketCategoryRepository categoryRepo) {
        this.ticketRepo = ticketRepo;
        this.componentRepo = componentRepo;
        this.categoryRepo = categoryRepo;
    }

    @Transactional(readOnly = true)
    public List<CITicket> findAll() {
        return ticketRepo.findAllWithDetails();
    }

    @Transactional(readOnly = true)
    public CITicket findById(String id) {
        return ticketRepo.findByIdWithDetails(id)
                .orElseThrow(() -> new ResourceNotFoundException("CI ticket not found: " + id));
    }

    public CITicket create(CreateCITicketRequest request) {
        CITicket ticket = new CITicket();
        ticket.setTitle(request.title());
        ticket.setDescription(request.description());
        ticket.setCategory(resolveCategory(request.categoryId()));
        ticket.setStartDate(LocalDate.parse(request.startDate()));
        ticket.setEndDate(LocalDate.parse(request.endDate()));
        ticket.setRomSize(request.romSize());
        if (request.complexityFlags() != null) {
            ticket.setComplexityFlags(new HashSet<>(request.complexityFlags()));
        }

        for (String componentId : request.componentIds()) {
            Component comp = componentRepo.findById(componentId)
                    .orElseThrow(() -> new ResourceNotFoundException("Component not found: " + componentId));
            CITicketComponent tc = new CITicketComponent();
            tc.setCiTicket(ticket);
            tc.setComponent(comp);
            ticket.getTicketComponents().add(tc);
        }

        return ticketRepo.save(ticket);
    }

    public CITicket update(String id, UpdateCITicketRequest request) {
        CITicket ticket = findById(id);

        if (request.title() != null) ticket.setTitle(request.title());
        if (request.description() != null) ticket.setDescription(request.description());
        ticket.setCategory(resolveCategory(request.categoryId()));
        if (request.startDate() != null) ticket.setStartDate(LocalDate.parse(request.startDate()));
        if (request.endDate() != null) ticket.setEndDate(LocalDate.parse(request.endDate()));
        if (request.romSize() != null) ticket.setRomSize(request.romSize());
        if (request.complexityFlags() != null) {
            ticket.setComplexityFlags(new HashSet<>(request.complexityFlags()));
        }

        if (request.componentIds() != null) {
            ticket.getTicketComponents().clear();
            for (String componentId : request.componentIds()) {
                Component comp = componentRepo.findById(componentId)
                        .orElseThrow(() -> new ResourceNotFoundException("Component not found: " + componentId));
                CITicketComponent tc = new CITicketComponent();
                tc.setCiTicket(ticket);
                tc.setComponent(comp);
                ticket.getTicketComponents().add(tc);
            }
        }

        return ticketRepo.save(ticket);
    }

    public CITicket transitionStatus(String id, String newStatusStr) {
        CITicket ticket = findById(id);
        TicketStatus newStatus;
        try {
            newStatus = TicketStatus.valueOf(newStatusStr);
        } catch (IllegalArgumentException e) {
            throw new InvalidStateTransitionException("Invalid status: " + newStatusStr);
        }

        if (!ticket.getStatus().canTransitionTo(newStatus)) {
            throw new InvalidStateTransitionException(
                    "Cannot transition from " + ticket.getStatus() + " to " + newStatus);
        }

        ticket.setStatus(newStatus);
        return ticketRepo.save(ticket);
    }

    public void delete(String id) {
        CITicket ticket = findById(id);
        ticketRepo.delete(ticket);
    }

    private TicketCategory resolveCategory(String categoryId) {
        if (categoryId == null) return null;
        return categoryRepo.findById(categoryId)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found: " + categoryId));
    }
}
