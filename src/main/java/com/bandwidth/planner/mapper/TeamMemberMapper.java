package com.bandwidth.planner.mapper;

import com.bandwidth.planner.dto.response.TeamMemberResponse;
import com.bandwidth.planner.dto.response.TeamMemberResponse.ComponentRef;
import com.bandwidth.planner.dto.response.TeamMemberResponse.ProficiencyResponse;
import com.bandwidth.planner.entity.TeamMember;

import java.util.List;

public final class TeamMemberMapper {

    private TeamMemberMapper() {}

    public static TeamMemberResponse toResponse(TeamMember member) {
        List<ProficiencyResponse> proficiencies = member.getProficiencies().stream()
                .map(p -> new ProficiencyResponse(
                        p.getId(),
                        new ComponentRef(p.getComponent().getId(), p.getComponent().getName()),
                        p.getLevel().name()
                ))
                .toList();

        return new TeamMemberResponse(
                member.getId(),
                member.getName(),
                member.getRole(),
                member.getEmail(),
                member.getHousekeepingAllocation(),
                proficiencies,
                member.getCreatedAt().toString(),
                member.getUpdatedAt().toString()
        );
    }
}
