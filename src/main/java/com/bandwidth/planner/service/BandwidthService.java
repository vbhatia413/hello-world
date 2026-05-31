package com.bandwidth.planner.service;

import com.bandwidth.planner.dto.response.BandwidthResponse;
import com.bandwidth.planner.dto.response.BandwidthResponse.*;
import com.bandwidth.planner.entity.Assignment;
import com.bandwidth.planner.entity.LeadershipRole;
import com.bandwidth.planner.entity.TeamMember;
import com.bandwidth.planner.repository.AssignmentRepository;
import com.bandwidth.planner.repository.TeamMemberRepository;
import com.bandwidth.planner.util.WorkingDayUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Service
@Transactional(readOnly = true)
public class BandwidthService {

    private final TeamMemberRepository memberRepo;
    private final AssignmentRepository assignmentRepo;
    private final CapacityReserveService capacityReserveService;

    public BandwidthService(TeamMemberRepository memberRepo,
                            AssignmentRepository assignmentRepo,
                            CapacityReserveService capacityReserveService) {
        this.memberRepo = memberRepo;
        this.assignmentRepo = assignmentRepo;
        this.capacityReserveService = capacityReserveService;
    }

    public int computeAssignablePool(LocalDate startDate, LocalDate endDate) {
        int memberCount = (int) memberRepo.count();
        int reservePct = capacityReserveService.getReservePercentage();
        int totalTeamCapacity = memberCount * 100;
        int reservePool = totalTeamCapacity * reservePct / 100;
        return totalTeamCapacity - reservePool;
    }

    public int computeTotalAssigned(LocalDate startDate, LocalDate endDate) {
        return assignmentRepo.sumOverlappingActiveAllocations(startDate, endDate);
    }

    public int computeRemainingPool(LocalDate startDate, LocalDate endDate) {
        return computeAssignablePool(startDate, endDate) - computeTotalAssigned(startDate, endDate);
    }

    public BandwidthResponse computeDashboard(LocalDate startDate, LocalDate endDate) {
        List<TeamMember> members = memberRepo.findAll();
        int memberCount = members.size();
        int reservePct = capacityReserveService.getReservePercentage();
        int dashWindowDays = WorkingDayUtils.countWorkingDays(startDate, endDate);

        // Team-level capacity in working-day units
        int totalTeamCapacity = memberCount * dashWindowDays;
        int reservePool = totalTeamCapacity * reservePct / 100;
        int assignablePool = totalTeamCapacity - reservePool;

        List<MemberBandwidth> memberData = new ArrayList<>();
        int totalAssignedDays = 0;

        for (TeamMember member : members) {
            List<Assignment> overlapping = assignmentRepo.findOverlappingActiveAssignments(
                    member.getId(), startDate, endDate);

            List<TicketAllocation> ticketAllocations = new ArrayList<>();
            int memberAllocatedDays = 0;

            for (Assignment a : overlapping) {
                LocalDate effectiveStart = a.getStartDate() != null ? a.getStartDate() : a.getCiTicket().getStartDate();
                LocalDate effectiveEnd   = a.getEndDate()   != null ? a.getEndDate()   : a.getCiTicket().getEndDate();

                // Clip assignment to the dashboard window
                LocalDate clippedStart = effectiveStart.isBefore(startDate) ? startDate : effectiveStart;
                LocalDate clippedEnd   = effectiveEnd.isAfter(endDate)       ? endDate   : effectiveEnd;

                // Proportional share of committed days that falls within the dashboard window
                int fullSpanDays    = WorkingDayUtils.countWorkingDays(effectiveStart, effectiveEnd);
                int clippedSpanDays = WorkingDayUtils.countWorkingDays(clippedStart, clippedEnd);
                int committed = a.getCommittedDays() != null ? a.getCommittedDays() : 0;
                int loeDays = fullSpanDays > 0
                        ? (int) Math.round((double) committed * clippedSpanDays / fullSpanDays)
                        : 0;
                memberAllocatedDays += loeDays;

                int allocationPct = dashWindowDays > 0
                        ? (int) Math.round(loeDays * 100.0 / dashWindowDays)
                        : 0;

                String categoryName = a.getCategory() != null
                        ? a.getCategory().getName()
                        : (a.getCiTicket().getCategory() != null ? a.getCiTicket().getCategory().getName() : null);

                ticketAllocations.add(new TicketAllocation(
                        new TicketRef(a.getCiTicket().getId(), a.getCiTicket().getTitle()),
                        allocationPct,
                        loeDays,
                        clippedStart.toString(),
                        clippedEnd.toString(),
                        categoryName
                ));
            }

            totalAssignedDays += memberAllocatedDays;

            int leadershipCapacity = member.getLeadershipRoles().stream()
                    .mapToInt(LeadershipRole::getCapacityPercentage).sum();
            int effectiveCapacity = 100 - leadershipCapacity;

            int memberAllocatedPct = dashWindowDays > 0
                    ? (int) Math.round(memberAllocatedDays * 100.0 / dashWindowDays)
                    : 0;

            List<LeadershipRoleRef> leadershipRoleRefs = member.getLeadershipRoles().stream()
                    .map(lr -> new LeadershipRoleRef(
                            lr.getRoleType().name(),
                            lr.getRoleType().getLabel(),
                            lr.getCapacityPercentage()))
                    .toList();

            memberData.add(new MemberBandwidth(
                    new MemberRef(member.getId(), member.getName(), member.getRole()),
                    ticketAllocations,
                    memberAllocatedPct,
                    effectiveCapacity - memberAllocatedPct,
                    memberAllocatedDays > (dashWindowDays * (100 - leadershipCapacity) / 100),
                    leadershipRoleRefs,
                    leadershipCapacity
            ));
        }

        int remainingPool = assignablePool - totalAssignedDays;

        return new BandwidthResponse(
                new Reserve(reservePct, totalTeamCapacity, reservePool, assignablePool),
                memberData,
                new Totals(totalAssignedDays, remainingPool, totalAssignedDays > assignablePool),
                new DateRange(startDate.toString(), endDate.toString()),
                dashWindowDays
        );
    }

}
