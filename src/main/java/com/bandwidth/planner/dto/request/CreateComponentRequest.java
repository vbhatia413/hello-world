package com.bandwidth.planner.dto.request;

import jakarta.validation.constraints.NotBlank;

public record CreateComponentRequest(
        @NotBlank String name,
        String description
) {}
