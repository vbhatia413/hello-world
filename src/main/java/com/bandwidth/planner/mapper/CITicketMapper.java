package com.bandwidth.planner.mapper;

import com.bandwidth.planner.dto.response.CITicketResponse;
import com.bandwidth.planner.dto.response.CITicketResponse.AssignmentRef;
import com.bandwidth.planner.dto.response.CITicketResponse.ComponentRef;
import com.bandwidth.planner.dto.response.CITicketResponse.MemberRef;
import com.bandwidth.planner.entity.CITicket;

import java.util.List;

public final class CITicketMapper {

    private CITicketMapper() {}

    public static CITicketResponse toResponse(CITicket ticket) {
        List<ComponentRef> components = ticket.getTicketComponents().stream()
                .map(tc -> new ComponentRef(tc.getComponent().getId(), tc.getComponent().getName()))
                .toList();

        List<AssignmentRef> assignments = ticket.getAssignments().stream()
                .map(a -> new AssignmentRef(
                        a.getId(),
                        new MemberRef(a.getTeamMember().getId(), a.getTeamMember().getName()),
                        a.getAllocationPercentage()
                ))
                .toList();

        return new CITicketResponse(
                ticket.getId(),
                ticket.getTitle(),
                ticket.getDescription(),
                ticket.getStartDate().toString(),
                ticket.getEndDate().toString(),
                ticket.getStatus().name(),
                components,
                assignments,
                ticket.getCreatedAt().toString(),
                ticket.getUpdatedAt().toString()
        );
    }
}
