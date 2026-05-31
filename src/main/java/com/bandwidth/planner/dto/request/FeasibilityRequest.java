package com.bandwidth.planner.dto.request;

import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotEmpty;
import java.time.LocalDate;
import java.util.List;

public record FeasibilityRequest(
        @NotEmpty List<String> componentIds,
        @jakarta.validation.constraints.NotBlank String startDate,
        @jakarta.validation.constraints.NotBlank String endDate,
        @Min(1) @Max(100) Integer requiredAllocation,
        String romSize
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
