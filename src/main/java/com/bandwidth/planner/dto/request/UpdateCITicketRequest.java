package com.bandwidth.planner.dto.request;

import jakarta.validation.constraints.AssertTrue;
import java.time.LocalDate;
import java.util.List;

public record UpdateCITicketRequest(
        String title,
        String description,
        String startDate,
        String endDate,
        List<String> componentIds
) {
    @AssertTrue(message = "endDate must be on or after startDate")
    public boolean isDateRangeValid() {
        if (startDate == null || endDate == null) return true;
        try {
            return !LocalDate.parse(endDate).isBefore(LocalDate.parse(startDate));
        } catch (Exception e) {
            return false;
        }
    }
}
