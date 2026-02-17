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
            int allocationPercentage,
            double proficiencyMatchScore,
            String createdAt
    ) {}

    public record MemberRef(String id, String name) {}
    public record TicketRef(String id, String title) {}
}
