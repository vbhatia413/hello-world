package com.bandwidth.planner.service;

import com.bandwidth.planner.dto.request.FeasibilityRequest;
import com.bandwidth.planner.dto.response.FeasibilityResponse;
import com.bandwidth.planner.dto.response.FeasibilityResponse.*;
import com.bandwidth.planner.entity.Assignment;
import com.bandwidth.planner.entity.CITicket;
import com.bandwidth.planner.entity.Component;
import com.bandwidth.planner.entity.Proficiency;
import com.bandwidth.planner.entity.TeamMember;
import com.bandwidth.planner.entity.enums.RomSize;
import com.bandwidth.planner.exception.DecompositionRequiredException;
import com.bandwidth.planner.repository.AssignmentRepository;
import com.bandwidth.planner.repository.CITicketRepository;
import com.bandwidth.planner.repository.ComponentRepository;
import com.bandwidth.planner.repository.ProficiencyRepository;
import com.bandwidth.planner.repository.TeamMemberRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true)
public class FeasibilityService {

    private final TeamMemberRepository memberRepo;
    private final ComponentRepository componentRepo;
    private final ProficiencyRepository proficiencyRepo;
    private final AssignmentRepository assignmentRepo;
    private final CITicketRepository ticketRepo;
    private final BandwidthService bandwidthService;
    private final ProficiencyService proficiencyService;

    public FeasibilityService(TeamMemberRepository memberRepo,
                              ComponentRepository componentRepo,
                              ProficiencyRepository proficiencyRepo,
                              AssignmentRepository assignmentRepo,
                              CITicketRepository ticketRepo,
                              BandwidthService bandwidthService,
                              ProficiencyService proficiencyService) {
        this.memberRepo = memberRepo;
        this.componentRepo = componentRepo;
        this.proficiencyRepo = proficiencyRepo;
        this.assignmentRepo = assignmentRepo;
        this.ticketRepo = ticketRepo;
        this.bandwidthService = bandwidthService;
        this.proficiencyService = proficiencyService;
    }

    public FeasibilityResponse assess(FeasibilityRequest request) {
        return assess(request, Collections.emptyList());
    }

    public FeasibilityResponse assess(FeasibilityRequest request, List<String> excludedTicketIds) {
        LocalDate startDate = LocalDate.parse(request.startDate());
        LocalDate endDate = LocalDate.parse(request.endDate());
        int requiredAllocation = request.requiredAllocation() != null ? request.requiredAllocation() : 100;
        Set<String> componentIds = new HashSet<>(request.componentIds());

        // ROM projection
        RomProjection romProjection = null;
        if (request.romSize() != null) {
            RomSize romSize;
            try {
                romSize = RomSize.valueOf(request.romSize());
            } catch (IllegalArgumentException e) {
                throw new IllegalArgumentException("Invalid romSize: " + request.romSize());
            }
            if (romSize.isRequiresDecomposition()) {
                throw new DecompositionRequiredException(
                        "ROM size " + romSize.name() + " requires phase decomposition before feasibility can be assessed");
            }
            romProjection = new RomProjection(
                    romSize.name(),
                    romSize.getMinLoeDays(),
                    romSize.getMaxLoeDays(),
                    romSize.getMinElapsedWeeks(),
                    romSize.getMaxElapsedWeeks(),
                    false
            );
        }

        List<TeamMember> allMembers = memberRepo.findAll();
        List<Candidate> candidates = new ArrayList<>();

        // Team-level remaining pool at requested start date
        int teamRemainingPool = bandwidthService.computeRemainingPool(startDate, endDate);
        if (!excludedTicketIds.isEmpty()) {
            // Subtract excluded ticket allocations from team total
            List<Assignment> excluded = assignmentRepo.findOverlappingActiveAssignmentsExcluding(
                    startDate, endDate, excludedTicketIds.isEmpty() ? List.of("__none__") : excludedTicketIds);
            // Actually need to get freed capacity — compute all - excluded
            int allAssigned = assignmentRepo.sumOverlappingActiveAllocations(startDate, endDate);
            int excludedAssigned = allMembers.stream()
                    .flatMap(m -> assignmentRepo.findOverlappingActiveAssignments(m.getId(), startDate, endDate).stream())
                    .filter(a -> excludedTicketIds.contains(a.getCiTicket().getId()))
                    .mapToInt(Assignment::getAllocationPercentage)
                    .sum();
            int assignablePool = bandwidthService.computeAssignablePool(startDate, endDate);
            teamRemainingPool = assignablePool - (allAssigned - excludedAssigned);
        }

        for (TeamMember member : allMembers) {
            double matchScore = proficiencyService.computeMatchScoreForComponents(member.getId(), componentIds);
            if (matchScore <= 0) continue;

            List<Assignment> overlapping = assignmentRepo.findOverlappingActiveAssignments(member.getId(), startDate, endDate);
            int memberTicketSum = overlapping.stream()
                    .filter(a -> !excludedTicketIds.contains(a.getCiTicket().getId()))
                    .mapToInt(Assignment::getAllocationPercentage)
                    .sum();
            int memberAvailable = 100 - memberTicketSum;

            List<CurrentAllocation> currentAllocations = overlapping.stream()
                    .filter(a -> !excludedTicketIds.contains(a.getCiTicket().getId()))
                    .map(a -> new CurrentAllocation(
                            new TicketRef(a.getCiTicket().getId(), a.getCiTicket().getTitle()),
                            a.getAllocationPercentage()
                    ))
                    .toList();

            candidates.add(new Candidate(
                    new MemberRef(member.getId(), member.getName(), member.getRole()),
                    matchScore,
                    memberAvailable,
                    currentAllocations,
                    teamRemainingPool >= requiredAllocation
            ));
        }

        candidates.sort(Comparator
                .comparingDouble(Candidate::proficiencyMatchScore).reversed()
                .thenComparingInt(Candidate::availableBandwidth).reversed());

        // Skill gaps
        List<SkillGap> skillGaps = computeSkillGaps(componentIds);

        // Earliest start date with 180-day lookahead (team-level check)
        String earliestStartDate = null;
        boolean horizonExceeded = false;
        CapacityGap capacityGap = null;

        boolean canStartNow = teamRemainingPool >= requiredAllocation;
        if (!canStartNow && !candidates.isEmpty()) {
            for (int dayOffset = 1; dayOffset <= 180; dayOffset++) {
                LocalDate checkStart = startDate.plusDays(dayOffset);
                LocalDate checkEnd = endDate.plusDays(dayOffset);
                int poolAtDate = bandwidthService.computeRemainingPool(checkStart, checkEnd);
                if (poolAtDate >= requiredAllocation) {
                    earliestStartDate = checkStart.toString();
                    break;
                }
            }
            if (earliestStartDate == null) {
                horizonExceeded = true;
                // Build capacity gap with blocking tickets
                LocalDate horizonEnd = startDate.plusDays(180);
                List<CITicket> activeTickets = ticketRepo.findActiveOverlapping(startDate, horizonEnd);
                List<BlockingTicket> blockingTickets = activeTickets.stream()
                        .filter(t -> !excludedTicketIds.contains(t.getId()))
                        .map(t -> {
                            int impact = t.getAssignments().stream()
                                    .mapToInt(Assignment::getAllocationPercentage)
                                    .sum();
                            return new BlockingTicket(t.getId(), t.getTitle(), impact, t.getEndDate().toString());
                        })
                        .sorted(Comparator.comparingInt(BlockingTicket::allocationImpact).reversed())
                        .toList();

                capacityGap = new CapacityGap(
                        "Team capacity is fully committed for the next 180 days. " +
                        "Consider pausing active tickets to free capacity.",
                        blockingTickets
                );
            }
        }

        int fullMatch = (int) candidates.stream()
                .filter(c -> c.proficiencyMatchScore() >= 100 && c.canTakeFullAllocation())
                .count();
        int partialMatch = (int) candidates.stream()
                .filter(c -> c.proficiencyMatchScore() > 0 && c.proficiencyMatchScore() < 100 && c.canTakeFullAllocation())
                .count();

        Summary summary = new Summary(
                candidates.size(),
                fullMatch,
                partialMatch,
                !skillGaps.isEmpty(),
                horizonExceeded
        );

        return new FeasibilityResponse(new FeasibilityData(
                romProjection,
                candidates,
                earliestStartDate,
                capacityGap,
                skillGaps,
                summary
        ));
    }

    private List<SkillGap> computeSkillGaps(Set<String> componentIds) {
        List<SkillGap> skillGaps = new ArrayList<>();
        for (String compId : componentIds) {
            Component comp = componentRepo.findById(compId).orElse(null);
            if (comp == null) continue;

            List<Proficiency> proficiencies = proficiencyRepo.findByComponentId(compId);
            if (proficiencies.isEmpty()) {
                skillGaps.add(new SkillGap(new ComponentRef(comp.getId(), comp.getName()), null));
            } else {
                boolean hasExpert = proficiencies.stream()
                        .anyMatch(p -> p.getLevel().getWeight() == 3);
                if (!hasExpert) {
                    Proficiency closest = proficiencies.stream()
                            .max(Comparator.comparingInt(p -> p.getLevel().getWeight()))
                            .orElse(null);
                    if (closest != null) {
                        skillGaps.add(new SkillGap(
                                new ComponentRef(comp.getId(), comp.getName()),
                                new ClosestMatch(
                                        new MemberRef(closest.getTeamMember().getId(),
                                                closest.getTeamMember().getName(),
                                                closest.getTeamMember().getRole()),
                                        closest.getLevel().name()
                                )
                        ));
                    }
                }
            }
        }
        return skillGaps;
    }
}
