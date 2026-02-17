package com.bandwidth.planner.dto.request;

import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import java.time.LocalDate;
import java.util.List;

public record CreateCITicketRequest(
        @NotBlank String title,
        String description,
        @NotBlank String startDate,
        @NotBlank String endDate,
        @NotEmpty List<String> componentIds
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
