package com.bandwidth.planner.mapper;

import com.bandwidth.planner.dto.response.ApiWarning;
import com.bandwidth.planner.dto.response.AssignmentResponse;
import com.bandwidth.planner.dto.response.AssignmentResponse.AssignmentData;
import com.bandwidth.planner.dto.response.AssignmentResponse.MemberRef;
import com.bandwidth.planner.dto.response.AssignmentResponse.TicketRef;
import com.bandwidth.planner.entity.Assignment;

import java.util.List;

public final class AssignmentMapper {

    private AssignmentMapper() {}

    public static AssignmentResponse toResponse(Assignment assignment, double matchScore, List<ApiWarning> warnings) {
        AssignmentData data = new AssignmentData(
                assignment.getId(),
                new MemberRef(assignment.getTeamMember().getId(), assignment.getTeamMember().getName()),
                new TicketRef(assignment.getCiTicket().getId(), assignment.getCiTicket().getTitle()),
                assignment.getAllocationPercentage(),
                matchScore,
                assignment.getCreatedAt().toString()
        );
        return new AssignmentResponse(data, warnings);
    }
}
