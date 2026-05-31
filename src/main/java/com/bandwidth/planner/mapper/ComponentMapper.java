package com.bandwidth.planner.mapper;

import com.bandwidth.planner.dto.response.ComponentResponse;
import com.bandwidth.planner.entity.Component;

public final class ComponentMapper {

    private ComponentMapper() {}

    public static ComponentResponse toResponse(Component component) {
        return new ComponentResponse(
                component.getId(),
                component.getName(),
                component.getDescription(),
                component.getCreatedAt().toString()
        );
    }
}
