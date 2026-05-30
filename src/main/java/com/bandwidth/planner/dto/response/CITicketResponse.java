package com.bandwidth.planner.dto.response;

import java.util.List;
import java.util.Set;

public record CITicketResponse(
        String id,
        String title,
        String description,
        TicketCategoryResponse category,
        String startDate,
        String endDate,
        String status,
        String romSize,
        Set<String> complexityFlags,
        boolean requiresDecomposition,
        List<ComponentRef> components,
        List<AssignmentRef> assignments,
        String createdAt,
        String updatedAt
) {
    public record ComponentRef(String id, String name) {}
    public record AssignmentRef(String id, MemberRef teamMember, int loeDays, int allocationPercentage, String startDate, String endDate, TicketCategoryResponse category) {}
    public record MemberRef(String id, String name) {}
}
