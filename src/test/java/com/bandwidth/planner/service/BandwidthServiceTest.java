package com.bandwidth.planner.service;

import com.bandwidth.planner.entity.Assignment;
import com.bandwidth.planner.entity.CITicket;
import com.bandwidth.planner.entity.TeamMember;
import com.bandwidth.planner.entity.enums.TicketStatus;
import com.bandwidth.planner.repository.AssignmentRepository;
import com.bandwidth.planner.repository.TeamMemberRepository;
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
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class BandwidthServiceTest {

    @Mock private TeamMemberRepository memberRepo;
    @Mock private AssignmentRepository assignmentRepo;
    @InjectMocks private BandwidthService bandwidthService;

    private TeamMember member;

    @BeforeEach
    void setUp() {
        member = new TeamMember();
        member.setId("m1");
        member.setName("Alice");
        member.setRole("Dev");
        member.setEmail("alice@test.com");
        member.setHousekeepingAllocation(20);
    }

    @Test
    void computeAvailableBandwidth_noAssignments() {
        when(memberRepo.findById("m1")).thenReturn(Optional.of(member));
        when(assignmentRepo.findOverlappingActiveAssignments(eq("m1"), any(), any()))
                .thenReturn(List.of());

        int result = bandwidthService.computeAvailableBandwidth("m1",
                LocalDate.of(2026, 3, 1), LocalDate.of(2026, 3, 31), null);

        assertEquals(80, result);
    }

    @Test
    void computeAvailableBandwidth_withAssignments() {
        Assignment a = createAssignment("a1", 30);
        when(memberRepo.findById("m1")).thenReturn(Optional.of(member));
        when(assignmentRepo.findOverlappingActiveAssignments(eq("m1"), any(), any()))
                .thenReturn(List.of(a));

        int result = bandwidthService.computeAvailableBandwidth("m1",
                LocalDate.of(2026, 3, 1), LocalDate.of(2026, 3, 31), null);

        assertEquals(50, result);
    }

    @Test
    void computeAvailableBandwidth_overAllocated() {
        Assignment a1 = createAssignment("a1", 50);
        Assignment a2 = createAssignment("a2", 40);
        when(memberRepo.findById("m1")).thenReturn(Optional.of(member));
        when(assignmentRepo.findOverlappingActiveAssignments(eq("m1"), any(), any()))
                .thenReturn(List.of(a1, a2));

        int result = bandwidthService.computeAvailableBandwidth("m1",
                LocalDate.of(2026, 3, 1), LocalDate.of(2026, 3, 31), null);

        assertEquals(-10, result);
    }

    @Test
    void computeAvailableBandwidth_excludeAssignment() {
        Assignment a1 = createAssignment("a1", 50);
        Assignment a2 = createAssignment("a2", 40);
        when(memberRepo.findById("m1")).thenReturn(Optional.of(member));
        when(assignmentRepo.findOverlappingActiveAssignments(eq("m1"), any(), any()))
                .thenReturn(List.of(a1, a2));

        int result = bandwidthService.computeAvailableBandwidth("m1",
                LocalDate.of(2026, 3, 1), LocalDate.of(2026, 3, 31), "a1");

        assertEquals(40, result);
    }

    @Test
    void computeAvailableBandwidth_memberNotFound() {
        when(memberRepo.findById("nonexistent")).thenReturn(Optional.empty());

        int result = bandwidthService.computeAvailableBandwidth("nonexistent",
                LocalDate.of(2026, 3, 1), LocalDate.of(2026, 3, 31), null);

        assertEquals(0, result);
    }

    private Assignment createAssignment(String id, int percentage) {
        CITicket ticket = new CITicket();
        ticket.setId("t1");
        ticket.setTitle("Test Ticket");
        ticket.setStartDate(LocalDate.of(2026, 3, 1));
        ticket.setEndDate(LocalDate.of(2026, 3, 31));
        ticket.setStatus(TicketStatus.OPEN);

        Assignment a = new Assignment();
        a.setId(id);
        a.setTeamMember(member);
        a.setCiTicket(ticket);
        a.setAllocationPercentage(percentage);
        return a;
    }
}
