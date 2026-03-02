package com.bandwidth.planner.dto.response;

import java.util.List;

public record FeasibilityResponse(FeasibilityData data) {

    public record FeasibilityData(
            RomProjection romProjection,
            List<Candidate> candidates,
            String earliestStartDate,
            CapacityGap capacityGap,
            List<SkillGap> skillGaps,
            Summary summary
    ) {}

    public record RomProjection(
            String size,
            int minLoeDays,
            Integer maxLoeDays,
            Integer minElapsedWeeks,
            Integer maxElapsedWeeks,
            boolean requiresDecomposition
    ) {}

    public record CapacityGap(
            String message,
            List<BlockingTicket> blockingTickets
    ) {}

    public record BlockingTicket(
            String id,
            String title,
            int allocationImpact,
            String endDate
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
            boolean hasSkillGaps,
            boolean horizonExceeded
    ) {}
}
