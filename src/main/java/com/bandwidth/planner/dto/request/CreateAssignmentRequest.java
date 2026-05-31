package com.bandwidth.planner.dto.request;

import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;

import java.time.LocalDate;

public record CreateAssignmentRequest(
        @NotBlank String teamMemberId,
        @NotBlank String ciTicketId,
        @Min(1) int loeDays,
        @NotBlank String startDate,
        @NotBlank String endDate,
        String categoryId,
        boolean bypassPoolCheck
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
