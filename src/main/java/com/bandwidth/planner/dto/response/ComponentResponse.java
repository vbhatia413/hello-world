package com.bandwidth.planner.dto.response;

public record ComponentResponse(
        String id,
        String name,
        String description,
        String createdAt
) {}
