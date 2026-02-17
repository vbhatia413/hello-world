package com.bandwidth.planner.dto.request;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;

public record UpdateAssignmentRequest(
        @Min(1) @Max(100) int allocationPercentage
) {}
