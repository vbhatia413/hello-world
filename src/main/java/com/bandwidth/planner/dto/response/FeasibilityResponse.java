package com.bandwidth.planner.dto.response;

import java.util.List;

public record FeasibilityResponse(FeasibilityData data) {

    public record FeasibilityData(
            List<Candidate> candidates,
            String earliestStartDate,
            List<SkillGap> skillGaps,
            Summary summary
    ) {}

    public record Candidate(
            MemberRef teamMember,
            double proficiencyMatchScore,
            int availableBandwidth,
            List<CurrentAllocation> currentAllocations,
            boolean canTakeFullAllocation
    ) {}

    public record MemberRef(String id, String name, String role) {}

    public record CurrentAllocation(
            TicketRef ciTicket,
            int allocationPercentage
    ) {}

    public record TicketRef(String id, String title) {}

    public record SkillGap(
            ComponentRef component,
            ClosestMatch closestMatch
    ) {}

    public record ComponentRef(String id, String name) {}

    public record ClosestMatch(
            MemberRef teamMember,
            String level
    ) {}

    public record Summary(
            int totalCandidates,
            int fullMatchCandidates,
            int partialMatchCandidates,
            boolean hasSkillGaps
    ) {}
}
