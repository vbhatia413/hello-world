package com.bandwidth.planner.dto.request;

import com.bandwidth.planner.entity.enums.ComplexityFlag;
import com.bandwidth.planner.entity.enums.RomSize;
import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;
import java.util.List;
import java.util.Set;

public record CreateCITicketRequest(
        @NotBlank String title,
        String description,
        List<String> categories,
        @NotBlank String startDate,
        @NotBlank String endDate,
        @NotNull RomSize romSize,
        Set<ComplexityFlag> complexityFlags,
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
