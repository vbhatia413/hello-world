package com.bandwidth.planner.service;

import com.bandwidth.planner.entity.Assignment;
import com.bandwidth.planner.entity.CITicket;
import com.bandwidth.planner.entity.TeamMember;
import com.bandwidth.planner.entity.enums.RomSize;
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

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class BandwidthServiceTest {

    @Mock private TeamMemberRepository memberRepo;
    @Mock private AssignmentRepository assignmentRepo;
    @Mock private CapacityReserveService capacityReserveService;
    @InjectMocks private BandwidthService bandwidthService;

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
    void computeRemainingPool_noAssignments_threeMembers() {
        // 3 members × 100 = 300 total, 20% reserve = 60, assignable = 240
        when(memberRepo.count()).thenReturn(3L);
        when(capacityReserveService.getReservePercentage()).thenReturn(20);
        when(assignmentRepo.sumOverlappingActiveAllocations(any(), any())).thenReturn(0);

        int result = bandwidthService.computeRemainingPool(
                LocalDate.of(2026, 3, 1), LocalDate.of(2026, 3, 31));

        assertEquals(240, result);
    }

    @Test
    void computeRemainingPool_withAssignments() {
        // 3 members, 20% reserve → assignable 240; 60% assigned → remaining 180
        when(memberRepo.count()).thenReturn(3L);
        when(capacityReserveService.getReservePercentage()).thenReturn(20);
        when(assignmentRepo.sumOverlappingActiveAllocations(any(), any())).thenReturn(60);

        int result = bandwidthService.computeRemainingPool(
                LocalDate.of(2026, 3, 1), LocalDate.of(2026, 3, 31));

        assertEquals(180, result);
    }

    @Test
    void computeRemainingPool_overCommitted() {
        // 2 members, 20% reserve → assignable 160; 180% assigned → remaining -20
        when(memberRepo.count()).thenReturn(2L);
        when(capacityReserveService.getReservePercentage()).thenReturn(20);
        when(assignmentRepo.sumOverlappingActiveAllocations(any(), any())).thenReturn(180);

        int result = bandwidthService.computeRemainingPool(
                LocalDate.of(2026, 3, 1), LocalDate.of(2026, 3, 31));

        assertEquals(-20, result);
    }

    @Test
    void computeAssignablePool_fourMembers_twentyPctReserve() {
        // 4 × 100 = 400, 20% = 80 reserve, assignable = 320
        when(memberRepo.count()).thenReturn(4L);
        when(capacityReserveService.getReservePercentage()).thenReturn(20);

        int result = bandwidthService.computeAssignablePool(
                LocalDate.of(2026, 3, 1), LocalDate.of(2026, 3, 31));

        assertEquals(320, result);
    }

    private Assignment createAssignment(String id, int percentage) {
        CITicket ticket = new CITicket();
        ticket.setId("t1");
        ticket.setTitle("Test Ticket");
        ticket.setStartDate(LocalDate.of(2026, 3, 1));
        ticket.setEndDate(LocalDate.of(2026, 3, 31));
        ticket.setStatus(TicketStatus.OPEN);
        ticket.setRomSize(RomSize.M);

        Assignment a = new Assignment();
        a.setId(id);
        a.setTeamMember(member);
        a.setCiTicket(ticket);
        a.setAllocationPercentage(percentage);
        return a;
    }
}
