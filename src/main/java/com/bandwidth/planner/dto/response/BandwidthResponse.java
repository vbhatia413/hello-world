package com.bandwidth.planner.dto.response;

import java.util.List;


public record BandwidthResponse(
        Reserve reserve,
        List<MemberBandwidth> members,
        Totals totals,
        DateRange dateRange,
        int dashWindowDays
) {
    public record Reserve(
            int percentage,
            int totalTeamCapacity,
            int reservePool,
            int assignablePool
    ) {}

    public record MemberBandwidth(
            MemberRef teamMember,
            List<TicketAllocation> ticketAllocations,
            int totalAllocated,
            int availableBandwidth,
            boolean isOverAllocated,
            List<LeadershipRoleRef> leadershipRoles,
            int leadershipCapacity
    ) {}

    public record Totals(
            int totalAssigned,
            int remainingPool,
            boolean isOverCommitted
    ) {}

    public record MemberRef(String id, String name, String role) {}

    public record TicketAllocation(
            TicketRef ciTicket,
            int allocationPercentage,
            int loeDays,
            String startDate,
            String endDate,
            String categoryName
    ) {}

    public record TicketRef(String id, String title) {}
    public record DateRange(String startDate, String endDate) {}
    public record LeadershipRoleRef(String roleType, String label, int capacityPercentage) {}
}
