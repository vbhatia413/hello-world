package com.bandwidth.planner.dto.response;

import java.util.List;

public record ScenarioResponse(
        ScenarioSummary scenario,
        FeasibilityResponse.FeasibilityData feasibility
) {
    public record ScenarioSummary(
            List<PausedTicket> pausedTickets,
            int totalFreedCapacity
    ) {}

    public record PausedTicket(
            String id,
            String title,
            int freedCapacity
    ) {}
}
