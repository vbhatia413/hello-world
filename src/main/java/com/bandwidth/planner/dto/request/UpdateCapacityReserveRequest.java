package com.bandwidth.planner.dto.request;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record UpdateCapacityReserveRequest(
        @NotNull @Min(1) @Max(50) Integer reservePercentage
) {}
