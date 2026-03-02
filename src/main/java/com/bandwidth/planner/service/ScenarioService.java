package com.bandwidth.planner.service;

import com.bandwidth.planner.dto.request.FeasibilityRequest;
import com.bandwidth.planner.dto.request.ScenarioFeasibilityRequest;
import com.bandwidth.planner.dto.response.FeasibilityResponse;
import com.bandwidth.planner.dto.response.ScenarioResponse;
import com.bandwidth.planner.dto.response.ScenarioResponse.PausedTicket;
import com.bandwidth.planner.dto.response.ScenarioResponse.ScenarioSummary;
import com.bandwidth.planner.entity.Assignment;
import com.bandwidth.planner.entity.CITicket;
import com.bandwidth.planner.exception.ResourceNotFoundException;
import com.bandwidth.planner.repository.AssignmentRepository;
import com.bandwidth.planner.repository.CITicketRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Service
@Transactional(readOnly = true)
public class ScenarioService {

    private final FeasibilityService feasibilityService;
    private final CITicketRepository ticketRepo;
    private final AssignmentRepository assignmentRepo;

    public ScenarioService(FeasibilityService feasibilityService,
                           CITicketRepository ticketRepo,
                           AssignmentRepository assignmentRepo) {
        this.feasibilityService = feasibilityService;
        this.ticketRepo = ticketRepo;
        this.assignmentRepo = assignmentRepo;
    }

    public ScenarioResponse runScenario(ScenarioFeasibilityRequest request) {
        List<String> pausedIds = request.pausedTicketIds();
        LocalDate startDate = LocalDate.parse(request.requestedStartDate());
        LocalDate endDate = LocalDate.parse(request.endDate());

        // Compute freed capacity per paused ticket
        List<PausedTicket> pausedTickets = new ArrayList<>();
        int totalFreedCapacity = 0;

        for (String ticketId : pausedIds) {
            CITicket ticket = ticketRepo.findById(ticketId)
                    .orElseThrow(() -> new ResourceNotFoundException("CI ticket not found: " + ticketId));

            int freed = assignmentRepo.findByCiTicketId(ticketId).stream()
                    .mapToInt(Assignment::getAllocationPercentage)
                    .sum();

            pausedTickets.add(new PausedTicket(ticketId, ticket.getTitle(), freed));
            totalFreedCapacity += freed;
        }

        // Build a FeasibilityRequest to reuse the feasibility logic
        FeasibilityRequest feasibilityRequest = new FeasibilityRequest(
                request.componentIds(),
                request.requestedStartDate(),
                request.endDate(),
                null,
                request.romSize()
        );

        // Run feasibility with excluded ticket IDs (read-only — no DB writes)
        FeasibilityResponse feasibilityResponse = feasibilityService.assess(feasibilityRequest, pausedIds);

        return new ScenarioResponse(
                new ScenarioSummary(pausedTickets, totalFreedCapacity),
                feasibilityResponse.data()
        );
    }
}
