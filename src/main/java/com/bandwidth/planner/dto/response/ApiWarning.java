package com.bandwidth.planner.dto.response;

public record ApiWarning(
        String type,
        String message,
        DateRange dateRange,
        Integer totalAllocation
) {
    public record DateRange(String start, String end) {}
}
