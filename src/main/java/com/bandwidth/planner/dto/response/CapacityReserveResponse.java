package com.bandwidth.planner.dto.response;

public record CapacityReserveResponse(
        int reservePercentage,
        String updatedAt
) {}
