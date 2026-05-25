package com.bandwidth.planner.dto.request;

import com.bandwidth.planner.entity.enums.ComplexityFlag;
import com.bandwidth.planner.entity.enums.RomSize;
import jakarta.validation.constraints.AssertTrue;
import java.time.LocalDate;
import java.util.List;
import java.util.Set;

public record UpdateCITicketRequest(
        String title,
        String description,
        List<String> categories,
        String startDate,
        String endDate,
        RomSize romSize,
        Set<ComplexityFlag> complexityFlags,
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
