package com.bandwidth.planner.mapper;

import com.bandwidth.planner.dto.response.CITicketResponse;
import com.bandwidth.planner.dto.response.CITicketResponse.AssignmentRef;
import com.bandwidth.planner.dto.response.CITicketResponse.ComponentRef;
import com.bandwidth.planner.dto.response.CITicketResponse.MemberRef;
import com.bandwidth.planner.dto.response.TicketCategoryResponse;
import com.bandwidth.planner.entity.CITicket;

import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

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
                        a.getCommittedDays() != null ? a.getCommittedDays() : 0,
                        a.getAllocationPercentage(),
                        a.getStartDate() != null ? a.getStartDate().toString() : ticket.getStartDate().toString(),
                        a.getEndDate() != null ? a.getEndDate().toString() : ticket.getEndDate().toString(),
                        a.getCategory() != null ? TicketCategoryMapper.toResponse(a.getCategory()) : null
                ))
                .toList();

        Set<String> complexityFlags = ticket.getComplexityFlags().stream()
                .map(Enum::name)
                .collect(Collectors.toSet());

        boolean requiresDecomposition = ticket.getRomSize() != null
                && ticket.getRomSize().isRequiresDecomposition();

        TicketCategoryResponse categoryResponse = ticket.getCategory() != null
                ? TicketCategoryMapper.toResponse(ticket.getCategory())
                : null;

        return new CITicketResponse(
                ticket.getId(),
                ticket.getTitle(),
                ticket.getDescription(),
                categoryResponse,
                ticket.getStartDate().toString(),
                ticket.getEndDate().toString(),
                ticket.getStatus().name(),
                ticket.getRomSize() != null ? ticket.getRomSize().name() : null,
                complexityFlags,
                requiresDecomposition,
                components,
                assignments,
                ticket.getCreatedAt().toString(),
                ticket.getUpdatedAt().toString()
        );
    }
}
