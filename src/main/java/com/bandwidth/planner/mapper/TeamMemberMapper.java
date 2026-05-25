package com.bandwidth.planner.mapper;

import com.bandwidth.planner.dto.response.TeamMemberResponse;
import com.bandwidth.planner.dto.response.TeamMemberResponse.ComponentRef;
import com.bandwidth.planner.dto.response.TeamMemberResponse.ProficiencyResponse;
import com.bandwidth.planner.dto.response.TeamMemberResponse.LeadershipRoleResponse;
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

        List<LeadershipRoleResponse> leadershipRoles = member.getLeadershipRoles().stream()
                .map(lr -> new LeadershipRoleResponse(
                        lr.getId(),
                        lr.getRoleType().name(),
                        lr.getRoleType().getLabel(),
                        lr.getCapacityPercentage()
                ))
                .toList();

        return new TeamMemberResponse(
                member.getId(),
                member.getName(),
                member.getRole(),
                member.getEmail(),
                proficiencies,
                leadershipRoles,
                member.getCreatedAt().toString(),
                member.getUpdatedAt().toString()
        );
    }
}
