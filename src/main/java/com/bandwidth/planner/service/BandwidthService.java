package com.bandwidth.planner.service;

import com.bandwidth.planner.dto.response.BandwidthResponse;
import com.bandwidth.planner.dto.response.BandwidthResponse.*;
import com.bandwidth.planner.entity.Assignment;
import com.bandwidth.planner.entity.TeamMember;
import com.bandwidth.planner.repository.AssignmentRepository;
import com.bandwidth.planner.repository.TeamMemberRepository;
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

    public BandwidthService(TeamMemberRepository memberRepo, AssignmentRepository assignmentRepo) {
        this.memberRepo = memberRepo;
        this.assignmentRepo = assignmentRepo;
    }

    public int computeAvailableBandwidth(String memberId, LocalDate startDate, LocalDate endDate, String excludeAssignmentId) {
        TeamMember member = memberRepo.findById(memberId).orElse(null);
        if (member == null) return 0;

        List<Assignment> overlapping = assignmentRepo.findOverlappingActiveAssignments(memberId, startDate, endDate);
        int ticketSum = overlapping.stream()
                .filter(a -> excludeAssignmentId == null || !a.getId().equals(excludeAssignmentId))
                .mapToInt(Assignment::getAllocationPercentage)
                .sum();

        return 100 - member.getHousekeepingAllocation() - ticketSum;
    }

    public BandwidthResponse computeDashboard(LocalDate startDate, LocalDate endDate) {
        List<TeamMember> members = memberRepo.findAll();
        List<MemberBandwidth> data = new ArrayList<>();

        for (TeamMember member : members) {
            List<Assignment> overlapping = assignmentRepo.findOverlappingActiveAssignments(member.getId(), startDate, endDate);

            List<TicketAllocation> ticketAllocations = overlapping.stream()
                    .map(a -> new TicketAllocation(
                            new TicketRef(a.getCiTicket().getId(), a.getCiTicket().getTitle()),
                            a.getAllocationPercentage(),
                            a.getCiTicket().getStartDate().toString(),
                            a.getCiTicket().getEndDate().toString()
                    ))
                    .toList();

            int ticketSum = overlapping.stream().mapToInt(Assignment::getAllocationPercentage).sum();
            int totalAllocated = member.getHousekeepingAllocation() + ticketSum;

            data.add(new MemberBandwidth(
                    new MemberRef(member.getId(), member.getName(), member.getRole()),
                    member.getHousekeepingAllocation(),
                    ticketAllocations,
                    totalAllocated,
                    100 - totalAllocated,
                    totalAllocated > 100
            ));
        }

        return new BandwidthResponse(data, new DateRange(startDate.toString(), endDate.toString()));
    }
}
