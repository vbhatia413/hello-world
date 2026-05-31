package com.bandwidth.planner.mapper;

import com.bandwidth.planner.dto.response.ApiWarning;
import com.bandwidth.planner.dto.response.AssignmentResponse;
import com.bandwidth.planner.dto.response.AssignmentResponse.AssignmentData;
import com.bandwidth.planner.dto.response.AssignmentResponse.MemberRef;
import com.bandwidth.planner.dto.response.AssignmentResponse.TicketRef;
import com.bandwidth.planner.entity.Assignment;
import com.bandwidth.planner.dto.response.TicketCategoryResponse;

import java.util.List;

public final class AssignmentMapper {

    private AssignmentMapper() {}

    public static AssignmentResponse toResponse(Assignment assignment, double matchScore, List<ApiWarning> warnings) {
        String startDate = assignment.getStartDate() != null
                ? assignment.getStartDate().toString()
                : assignment.getCiTicket().getStartDate().toString();
        String endDate = assignment.getEndDate() != null
                ? assignment.getEndDate().toString()
                : assignment.getCiTicket().getEndDate().toString();
        TicketCategoryResponse categoryResponse = assignment.getCategory() != null
                ? TicketCategoryMapper.toResponse(assignment.getCategory())
                : null;
        int committed = assignment.getCommittedDays() != null ? assignment.getCommittedDays() : 0;
        AssignmentData data = new AssignmentData(
                assignment.getId(),
                new MemberRef(assignment.getTeamMember().getId(), assignment.getTeamMember().getName()),
                new TicketRef(assignment.getCiTicket().getId(), assignment.getCiTicket().getTitle()),
                committed,
                assignment.getAllocationPercentage(),
                startDate,
                endDate,
                categoryResponse,
                matchScore,
                assignment.getCreatedAt().toString()
        );
        return new AssignmentResponse(data, warnings);
    }
}
