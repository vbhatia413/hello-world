package com.bandwidth.planner.dto.response;

import java.util.List;

public record ErrorResponse(ErrorBody error) {
    public record ErrorBody(
            String code,
            String message,
            List<FieldError> details
    ) {}

    public record FieldError(String field, String message) {}
}
