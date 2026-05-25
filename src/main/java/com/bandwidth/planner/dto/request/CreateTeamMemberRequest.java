package com.bandwidth.planner.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.util.List;

public record CreateTeamMemberRequest(
        @NotBlank String name,
        @NotBlank String role,
        @NotBlank @Email String email,
        @Valid List<ProficiencyEntry> proficiencies,
        @Valid List<LeadershipRoleEntry> leadershipRoles
) {
    public record ProficiencyEntry(
            @NotBlank String componentId,
            @NotBlank String level
    ) {}

    public record LeadershipRoleEntry(
            @NotBlank String roleType,
            @Min(0) @Max(100) int capacityPercentage
    ) {}
}
