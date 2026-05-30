package com.bandwidth.planner.dto.response;

import java.util.List;

public record AssignmentResponse(
        AssignmentData data,
        List<ApiWarning> warnings
) {
    public record AssignmentData(
            String id,
            MemberRef teamMember,
            TicketRef ciTicket,
            int loeDays,
            int allocationPercentage,
            String startDate,
            String endDate,
            TicketCategoryResponse category,
            double proficiencyMatchScore,
            String createdAt
    ) {}

    public record MemberRef(String id, String name) {}
    public record TicketRef(String id, String title) {}
}
