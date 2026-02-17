package com.bandwidth.planner.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.util.List;

public record UpdateTeamMemberRequest(
        String name,
        String role,
        @Email String email,
        @Min(0) @Max(100) Integer housekeepingAllocation,
        @Valid List<CreateTeamMemberRequest.ProficiencyEntry> proficiencies
) {}
