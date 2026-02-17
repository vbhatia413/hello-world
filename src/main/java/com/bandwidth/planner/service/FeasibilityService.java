package com.bandwidth.planner.service;

import com.bandwidth.planner.dto.request.FeasibilityRequest;
import com.bandwidth.planner.dto.response.FeasibilityResponse;
import com.bandwidth.planner.dto.response.FeasibilityResponse.*;
import com.bandwidth.planner.entity.Assignment;
import com.bandwidth.planner.entity.Component;
import com.bandwidth.planner.entity.Proficiency;
import com.bandwidth.planner.entity.TeamMember;
import com.bandwidth.planner.repository.AssignmentRepository;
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
    private final BandwidthService bandwidthService;
    private final ProficiencyService proficiencyService;

    public FeasibilityService(TeamMemberRepository memberRepo,
                              ComponentRepository componentRepo,
                              ProficiencyRepository proficiencyRepo,
                              AssignmentRepository assignmentRepo,
                              BandwidthService bandwidthService,
                              ProficiencyService proficiencyService) {
        this.memberRepo = memberRepo;
        this.componentRepo = componentRepo;
        this.proficiencyRepo = proficiencyRepo;
        this.assignmentRepo = assignmentRepo;
        this.bandwidthService = bandwidthService;
        this.proficiencyService = proficiencyService;
    }

    public FeasibilityResponse assess(FeasibilityRequest request) {
        LocalDate startDate = LocalDate.parse(request.startDate());
        LocalDate endDate = LocalDate.parse(request.endDate());
        int requiredAllocation = request.requiredAllocation() != null ? request.requiredAllocation() : 100;
        Set<String> componentIds = new HashSet<>(request.componentIds());

        List<TeamMember> allMembers = memberRepo.findAll();
        List<Candidate> candidates = new ArrayList<>();

        for (TeamMember member : allMembers) {
            double matchScore = proficiencyService.computeMatchScoreForComponents(member.getId(), componentIds);
            if (matchScore <= 0) continue;

            int available = bandwidthService.computeAvailableBandwidth(member.getId(), startDate, endDate, null);

            List<Assignment> overlapping = assignmentRepo.findOverlappingActiveAssignments(member.getId(), startDate, endDate);
            List<CurrentAllocation> currentAllocations = overlapping.stream()
                    .map(a -> new CurrentAllocation(
                            new TicketRef(a.getCiTicket().getId(), a.getCiTicket().getTitle()),
                            a.getAllocationPercentage()
                    ))
                    .toList();

            candidates.add(new Candidate(
                    new MemberRef(member.getId(), member.getName(), member.getRole()),
                    matchScore,
                    available,
                    currentAllocations,
                    available >= requiredAllocation
            ));
        }

        candidates.sort(Comparator
                .comparingDouble(Candidate::proficiencyMatchScore).reversed()
                .thenComparingInt(Candidate::availableBandwidth).reversed());

        // Skill gaps
        List<SkillGap> skillGaps = new ArrayList<>();
        for (String compId : componentIds) {
            Component comp = componentRepo.findById(compId).orElse(null);
            if (comp == null) continue;

            List<Proficiency> proficiencies = proficiencyRepo.findByComponentId(compId);
            if (proficiencies.isEmpty()) {
                skillGaps.add(new SkillGap(
                        new ComponentRef(comp.getId(), comp.getName()),
                        null
                ));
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

        // Earliest start date (90-day lookahead)
        String earliestStartDate = null;
        boolean anyCanTake = candidates.stream().anyMatch(Candidate::canTakeFullAllocation);
        if (!anyCanTake && !candidates.isEmpty()) {
            for (int dayOffset = 1; dayOffset <= 90; dayOffset++) {
                LocalDate checkStart = startDate.plusDays(dayOffset);
                LocalDate checkEnd = endDate.plusDays(dayOffset);
                for (Candidate candidate : candidates) {
                    int bw = bandwidthService.computeAvailableBandwidth(
                            candidate.teamMember().id(), checkStart, checkEnd, null);
                    if (bw >= requiredAllocation) {
                        earliestStartDate = checkStart.toString();
                        break;
                    }
                }
                if (earliestStartDate != null) break;
            }
        }

        // Summary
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
                !skillGaps.isEmpty()
        );

        return new FeasibilityResponse(new FeasibilityData(
                candidates,
                earliestStartDate,
                skillGaps,
                summary
        ));
    }
}
