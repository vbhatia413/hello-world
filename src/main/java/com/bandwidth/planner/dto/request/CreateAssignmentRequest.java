package com.bandwidth.planner.dto.request;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;

public record CreateAssignmentRequest(
        @NotBlank String teamMemberId,
        @NotBlank String ciTicketId,
        @Min(1) @Max(100) int allocationPercentage
) {}
