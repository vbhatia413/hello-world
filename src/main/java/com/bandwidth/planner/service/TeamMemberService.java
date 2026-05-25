package com.bandwidth.planner.service;

import com.bandwidth.planner.dto.request.CreateTeamMemberRequest;
import com.bandwidth.planner.dto.request.UpdateTeamMemberRequest;
import com.bandwidth.planner.entity.Component;
import com.bandwidth.planner.entity.LeadershipRole;
import com.bandwidth.planner.entity.Proficiency;
import com.bandwidth.planner.entity.TeamMember;
import com.bandwidth.planner.entity.enums.LeadershipRoleType;
import com.bandwidth.planner.entity.enums.ProficiencyLevel;
import com.bandwidth.planner.exception.ConflictException;
import com.bandwidth.planner.exception.ResourceNotFoundException;
import com.bandwidth.planner.repository.AssignmentRepository;
import com.bandwidth.planner.repository.ComponentRepository;
import com.bandwidth.planner.repository.TeamMemberRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class TeamMemberService {

    private final TeamMemberRepository memberRepo;
    private final ComponentRepository componentRepo;
    private final AssignmentRepository assignmentRepo;

    public TeamMemberService(TeamMemberRepository memberRepo,
                             ComponentRepository componentRepo,
                             AssignmentRepository assignmentRepo) {
        this.memberRepo = memberRepo;
        this.componentRepo = componentRepo;
        this.assignmentRepo = assignmentRepo;
    }

    @Transactional(readOnly = true)
    public List<TeamMember> findAll() {
        return memberRepo.findAllWithProficiencies();
    }

    @Transactional(readOnly = true)
    public TeamMember findById(String id) {
        return memberRepo.findByIdWithProficiencies(id)
                .orElseThrow(() -> new ResourceNotFoundException("Team member not found: " + id));
    }

    public TeamMember create(CreateTeamMemberRequest request) {
        memberRepo.findByEmailIgnoreCase(request.email())
                .ifPresent(m -> { throw new ConflictException("Team member with email '" + request.email() + "' already exists"); });

        TeamMember member = new TeamMember();
        member.setName(request.name());
        member.setRole(request.role());
        member.setEmail(request.email());

        if (request.proficiencies() != null) {
            for (CreateTeamMemberRequest.ProficiencyEntry entry : request.proficiencies()) {
                Proficiency prof = new Proficiency();
                Component comp = componentRepo.findById(entry.componentId())
                        .orElseThrow(() -> new ResourceNotFoundException("Component not found: " + entry.componentId()));
                prof.setTeamMember(member);
                prof.setComponent(comp);
                prof.setLevel(ProficiencyLevel.valueOf(entry.level()));
                member.getProficiencies().add(prof);
            }
        }

        if (request.leadershipRoles() != null) {
            for (CreateTeamMemberRequest.LeadershipRoleEntry entry : request.leadershipRoles()) {
                LeadershipRole lr = new LeadershipRole();
                lr.setTeamMember(member);
                lr.setRoleType(LeadershipRoleType.valueOf(entry.roleType()));
                lr.setCapacityPercentage(entry.capacityPercentage());
                member.getLeadershipRoles().add(lr);
            }
        }

        return memberRepo.save(member);
    }

    public TeamMember update(String id, UpdateTeamMemberRequest request) {
        TeamMember member = findById(id);

        if (request.name() != null) member.setName(request.name());
        if (request.role() != null) member.setRole(request.role());
        if (request.email() != null) {
            memberRepo.findByEmailIgnoreCase(request.email())
                    .filter(m -> !m.getId().equals(id))
                    .ifPresent(m -> { throw new ConflictException("Team member with email '" + request.email() + "' already exists"); });
            member.setEmail(request.email());
        }

        if (request.proficiencies() != null) {
            member.getProficiencies().clear();
            for (CreateTeamMemberRequest.ProficiencyEntry entry : request.proficiencies()) {
                Proficiency prof = new Proficiency();
                Component comp = componentRepo.findById(entry.componentId())
                        .orElseThrow(() -> new ResourceNotFoundException("Component not found: " + entry.componentId()));
                prof.setTeamMember(member);
                prof.setComponent(comp);
                prof.setLevel(ProficiencyLevel.valueOf(entry.level()));
                member.getProficiencies().add(prof);
            }
        }

        if (request.leadershipRoles() != null) {
            member.getLeadershipRoles().clear();
            for (CreateTeamMemberRequest.LeadershipRoleEntry entry : request.leadershipRoles()) {
                LeadershipRole lr = new LeadershipRole();
                lr.setTeamMember(member);
                lr.setRoleType(LeadershipRoleType.valueOf(entry.roleType()));
                lr.setCapacityPercentage(entry.capacityPercentage());
                member.getLeadershipRoles().add(lr);
            }
        }

        return memberRepo.save(member);
    }

    public void delete(String id) {
        TeamMember member = findById(id);

        if (!assignmentRepo.findByTeamMemberId(id).isEmpty()) {
            throw new ConflictException("Cannot delete team member: has active assignments");
        }

        memberRepo.delete(member);
    }
}
