package com.bandwidth.planner.dto.response;

import java.util.List;

public record CITicketResponse(
        String id,
        String title,
        String description,
        String startDate,
        String endDate,
        String status,
        List<ComponentRef> components,
        List<AssignmentRef> assignments,
        String createdAt,
        String updatedAt
) {
    public record ComponentRef(String id, String name) {}
    public record AssignmentRef(String id, MemberRef teamMember, int allocationPercentage) {}
    public record MemberRef(String id, String name) {}
}
