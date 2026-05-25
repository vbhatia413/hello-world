package com.bandwidth.planner.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.util.List;

public record UpdateTeamMemberRequest(
        String name,
        String role,
        @Email String email,
        @Valid List<CreateTeamMemberRequest.ProficiencyEntry> proficiencies,
        @Valid List<CreateTeamMemberRequest.LeadershipRoleEntry> leadershipRoles
) {}
