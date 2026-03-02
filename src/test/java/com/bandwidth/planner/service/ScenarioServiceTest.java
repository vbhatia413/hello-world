package com.bandwidth.planner.service;

import com.bandwidth.planner.dto.request.ScenarioFeasibilityRequest;
import com.bandwidth.planner.dto.response.FeasibilityResponse;
import com.bandwidth.planner.dto.response.ScenarioResponse;
import com.bandwidth.planner.entity.Assignment;
import com.bandwidth.planner.entity.CITicket;
import com.bandwidth.planner.entity.TeamMember;
import com.bandwidth.planner.entity.enums.RomSize;
import com.bandwidth.planner.entity.enums.TicketStatus;
import com.bandwidth.planner.repository.AssignmentRepository;
import com.bandwidth.planner.repository.CITicketRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ScenarioServiceTest {

    @Mock private FeasibilityService feasibilityService;
    @Mock private CITicketRepository ticketRepo;
    @Mock private AssignmentRepository assignmentRepo;
    @InjectMocks private ScenarioService scenarioService;

    private CITicket ticket;
    private TeamMember member;

    @BeforeEach
    void setUp() {
        member = new TeamMember();
        member.setId("m1");
        member.setName("Alice");

        ticket = new CITicket();
        ticket.setId("t1");
        ticket.setTitle("Homepage Redesign");
        ticket.setStartDate(LocalDate.of(2026, 3, 1));
        ticket.setEndDate(LocalDate.of(2026, 4, 1));
        ticket.setStatus(TicketStatus.IN_PROGRESS);
        ticket.setRomSize(RomSize.M);

        Assignment a = new Assignment();
        a.setId("a1");
        a.setTeamMember(member);
        a.setCiTicket(ticket);
        a.setAllocationPercentage(40);
        ticket.getAssignments().add(a);
    }

    @Test
    void runScenario_computesFreedCapacity() {
        when(ticketRepo.findById("t1")).thenReturn(Optional.of(ticket));
        when(assignmentRepo.findByCiTicketId("t1")).thenReturn(List.of(ticket.getAssignments().iterator().next()));
        when(feasibilityService.assess(any(), any())).thenReturn(buildEmptyFeasibility());

        ScenarioFeasibilityRequest request = new ScenarioFeasibilityRequest(
                List.of("comp1"), "M", "2026-03-01", "2026-06-01", List.of("t1"));

        ScenarioResponse response = scenarioService.runScenario(request);

        assertEquals(1, response.scenario().pausedTickets().size());
        assertEquals("Homepage Redesign", response.scenario().pausedTickets().get(0).title());
        assertEquals(40, response.scenario().pausedTickets().get(0).freedCapacity());
        assertEquals(40, response.scenario().totalFreedCapacity());
    }

    @Test
    void runScenario_doesNotModifyDatabase() {
        when(ticketRepo.findById("t1")).thenReturn(Optional.of(ticket));
        when(assignmentRepo.findByCiTicketId("t1")).thenReturn(List.of());
        when(feasibilityService.assess(any(), any())).thenReturn(buildEmptyFeasibility());

        ScenarioFeasibilityRequest request = new ScenarioFeasibilityRequest(
                List.of("comp1"), "M", "2026-03-01", "2026-06-01", List.of("t1"));

        scenarioService.runScenario(request);

        // Verify no save/delete calls on ticket or assignment repos
        verify(ticketRepo, never()).save(any());
        verify(ticketRepo, never()).delete(any());
        verify(assignmentRepo, never()).save(any());
        verify(assignmentRepo, never()).delete(any());
    }

    private FeasibilityResponse buildEmptyFeasibility() {
        return new FeasibilityResponse(new FeasibilityResponse.FeasibilityData(
                null, List.of(), null, null, List.of(),
                new FeasibilityResponse.Summary(0, 0, 0, false, false)
        ));
    }
}
