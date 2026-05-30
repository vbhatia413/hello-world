package com.bandwidth.planner.dto.request;

import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.Min;

import java.time.LocalDate;

public record UpdateAssignmentRequest(
        @Min(1) Integer loeDays,
        String startDate,
        String endDate,
        String categoryId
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
