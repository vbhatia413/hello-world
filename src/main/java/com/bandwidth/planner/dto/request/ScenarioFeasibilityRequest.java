package com.bandwidth.planner.dto.request;

import jakarta.validation.constraints.NotEmpty;
import java.util.List;

public record ScenarioFeasibilityRequest(
        @NotEmpty List<String> componentIds,
        String romSize,
        @jakarta.validation.constraints.NotBlank String requestedStartDate,
        @jakarta.validation.constraints.NotBlank String endDate,
        List<String> pausedTicketIds
) {
    public List<String> pausedTicketIds() {
        return pausedTicketIds != null ? pausedTicketIds : List.of();
    }
}
