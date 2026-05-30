package com.bandwidth.planner.mapper;

import com.bandwidth.planner.dto.response.TicketCategoryResponse;
import com.bandwidth.planner.entity.TicketCategory;

public final class TicketCategoryMapper {

    private TicketCategoryMapper() {}

    public static TicketCategoryResponse toResponse(TicketCategory category) {
        if (category == null) return null;
        return new TicketCategoryResponse(category.getId(), category.getName(), category.getDescription());
    }
}
