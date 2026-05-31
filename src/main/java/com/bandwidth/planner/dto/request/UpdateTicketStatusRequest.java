package com.bandwidth.planner.dto.request;

import jakarta.validation.constraints.NotBlank;

public record UpdateTicketStatusRequest(
        @NotBlank String status
) {}
