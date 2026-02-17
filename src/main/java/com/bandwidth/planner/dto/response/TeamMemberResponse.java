package com.bandwidth.planner.dto.response;

import java.util.List;

public record TeamMemberResponse(
        String id,
        String name,
        String role,
        String email,
        int housekeepingAllocation,
        List<ProficiencyResponse> proficiencies,
        String createdAt,
        String updatedAt
) {
    public record ProficiencyResponse(
            String id,
            ComponentRef component,
            String level
    ) {}

    public record ComponentRef(String id, String name) {}
}
