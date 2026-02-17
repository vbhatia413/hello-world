package com.bandwidth.planner.dto.response;

import java.util.List;

public record BandwidthResponse(
        List<MemberBandwidth> data,
        DateRange dateRange
) {
    public record MemberBandwidth(
            MemberRef teamMember,
            int housekeepingAllocation,
            List<TicketAllocation> ticketAllocations,
            int totalAllocated,
            int availableBandwidth,
            boolean isOverAllocated
    ) {}

    public record MemberRef(String id, String name, String role) {}

    public record TicketAllocation(
            TicketRef ciTicket,
            int allocationPercentage,
            String startDate,
            String endDate
    ) {}

    public record TicketRef(String id, String title) {}
    public record DateRange(String startDate, String endDate) {}
}
