package com.bandwidth.planner.service;

import com.bandwidth.planner.dto.request.CreateAssignmentRequest;
import com.bandwidth.planner.entity.CITicket;
import com.bandwidth.planner.entity.TeamMember;
import com.bandwidth.planner.entity.enums.RomSize;
import com.bandwidth.planner.entity.enums.TicketStatus;
import com.bandwidth.planner.exception.DecompositionRequiredException;
import com.bandwidth.planner.repository.AssignmentRepository;
import com.bandwidth.planner.repository.CITicketRepository;
import com.bandwidth.planner.repository.TeamMemberRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.lang.reflect.Field;
import java.time.Instant;
import java.time.LocalDate;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AssignmentServiceTest {

    @Mock private AssignmentRepository assignmentRepo;
    @Mock private TeamMemberRepository memberRepo;
    @Mock private CITicketRepository ticketRepo;
    @Mock private BandwidthService bandwidthService;
    @Mock private ProficiencyService proficiencyService;
    @InjectMocks private AssignmentService assignmentService;

    private TeamMember member;

    @BeforeEach
    void setUp() {
        member = new TeamMember();
        member.setId("m1");
        member.setName("Alice");
        member.setRole("Dev");
        member.setEmail("alice@test.com");
    }

    @Test
    void create_withXxlTicket_throwsDecompositionRequired() {
        CITicket ticket = buildTicket("t1", "Large Initiative", RomSize.XXL);
        when(memberRepo.findById("m1")).thenReturn(Optional.of(member));
        when(ticketRepo.findById("t1")).thenReturn(Optional.of(ticket));

        CreateAssignmentRequest request = new CreateAssignmentRequest(
                "m1", "t1", 10, "2026-03-01", "2026-06-01", null, false);

        DecompositionRequiredException ex = assertThrows(
                DecompositionRequiredException.class,
                () -> assignmentService.create(request));

        assertTrue(ex.getMessage().contains("XXL"));
        assertTrue(ex.getMessage().contains("decomposition"));
    }

    @Test
    void create_withXxxlTicket_throwsDecompositionRequired() {
        CITicket ticket = buildTicket("t2", "Massive Initiative", RomSize.XXXL);
        when(memberRepo.findById("m1")).thenReturn(Optional.of(member));
        when(ticketRepo.findById("t2")).thenReturn(Optional.of(ticket));

        CreateAssignmentRequest request = new CreateAssignmentRequest(
                "m1", "t2", 10, "2026-03-01", "2026-06-01", null, false);

        assertThrows(DecompositionRequiredException.class,
                () -> assignmentService.create(request));
    }

    @Test
    void create_beyondAssignablePool_throwsWithShortfall() {
        CITicket ticket = buildTicket("t3", "Normal Ticket", RomSize.M);
        when(memberRepo.findById("m1")).thenReturn(Optional.of(member));
        when(ticketRepo.findById("t3")).thenReturn(Optional.of(ticket));
        // Remaining pool is 20%, loeDays=20 over 66 working days ≈ 30% → shortfall 10%
        when(bandwidthService.computeRemainingPool(
                ticket.getStartDate(), ticket.getEndDate())).thenReturn(20);

        CreateAssignmentRequest request = new CreateAssignmentRequest(
                "m1", "t3", 20, "2026-03-01", "2026-06-01", null, false);

        IllegalArgumentException ex = assertThrows(
                IllegalArgumentException.class,
                () -> assignmentService.create(request));

        assertTrue(ex.getMessage().contains("shortfall"));
        assertTrue(ex.getMessage().contains("reserve"));
    }

    @Test
    void create_withinAssignablePool_succeeds() {
        CITicket ticket = buildTicket("t4", "Normal Ticket", RomSize.S);
        when(memberRepo.findById("m1")).thenReturn(Optional.of(member));
        when(ticketRepo.findById("t4")).thenReturn(Optional.of(ticket));
        when(bandwidthService.computeRemainingPool(
                ticket.getStartDate(), ticket.getEndDate())).thenReturn(100);
        when(assignmentRepo.findByTeamMemberIdAndCiTicketIdAndCategoryIsNull("m1", "t4"))
                .thenReturn(Optional.empty());
        when(proficiencyService.computeMatchScore("m1", "t4")).thenReturn(0.8);

        com.bandwidth.planner.entity.Assignment saved = new com.bandwidth.planner.entity.Assignment();
        saved.setId("a1");
        saved.setTeamMember(member);
        saved.setCiTicket(ticket);
        saved.setAllocationPercentage(13);
        saved.setCommittedDays(9);
        try {
            Field f = com.bandwidth.planner.entity.Assignment.class.getDeclaredField("createdAt");
            f.setAccessible(true);
            f.set(saved, Instant.now());
        } catch (Exception e) {
            throw new RuntimeException(e);
        }
        when(assignmentRepo.save(org.mockito.ArgumentMatchers.any())).thenReturn(saved);
        when(assignmentRepo.findOverlappingActiveAssignments(
                org.mockito.ArgumentMatchers.anyString(),
                org.mockito.ArgumentMatchers.any(),
                org.mockito.ArgumentMatchers.any())).thenReturn(java.util.List.of());

        CreateAssignmentRequest request = new CreateAssignmentRequest(
                "m1", "t4", 9, "2026-03-01", "2026-06-01", null, false);

        assertDoesNotThrow(() -> assignmentService.create(request));
    }

    private CITicket buildTicket(String id, String title, RomSize romSize) {
        CITicket ticket = new CITicket();
        ticket.setId(id);
        ticket.setTitle(title);
        ticket.setStartDate(LocalDate.of(2026, 3, 1));
        ticket.setEndDate(LocalDate.of(2026, 6, 1));
        ticket.setStatus(TicketStatus.OPEN);
        ticket.setRomSize(romSize);
        return ticket;
    }
}
