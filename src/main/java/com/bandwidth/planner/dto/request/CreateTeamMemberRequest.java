package com.bandwidth.planner.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.util.List;

public record CreateTeamMemberRequest(
        @NotBlank String name,
        @NotBlank String role,
        @NotBlank @Email String email,
        @Min(0) @Max(100) Integer housekeepingAllocation,
        @Valid List<ProficiencyEntry> proficiencies
) {
    public record ProficiencyEntry(
            @NotBlank String componentId,
            @NotBlank String level
    ) {}
}
