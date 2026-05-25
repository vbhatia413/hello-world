package com.bandwidth.planner.dto.response;

import java.util.List;

public record TeamMemberResponse(
        String id,
        String name,
        String role,
        String email,
        List<ProficiencyResponse> proficiencies,
        List<LeadershipRoleResponse> leadershipRoles,
        String createdAt,
        String updatedAt
) {
    public record ProficiencyResponse(
            String id,
            ComponentRef component,
            String level
    ) {}

    public record ComponentRef(String id, String name) {}

    public record LeadershipRoleResponse(
            String id,
            String roleType,
            String label,
            int capacityPercentage
    ) {}
}
