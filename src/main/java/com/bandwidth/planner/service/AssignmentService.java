package com.bandwidth.planner.service;

import com.bandwidth.planner.dto.request.CreateAssignmentRequest;
import com.bandwidth.planner.dto.request.UpdateAssignmentRequest;
import com.bandwidth.planner.dto.response.ApiWarning;
import com.bandwidth.planner.dto.response.AssignmentResponse;
import com.bandwidth.planner.entity.Assignment;
import com.bandwidth.planner.entity.CITicket;
import com.bandwidth.planner.entity.TeamMember;
import com.bandwidth.planner.exception.ConflictException;
import com.bandwidth.planner.exception.DecompositionRequiredException;
import com.bandwidth.planner.exception.ResourceNotFoundException;
import com.bandwidth.planner.mapper.AssignmentMapper;
import com.bandwidth.planner.repository.AssignmentRepository;
import com.bandwidth.planner.repository.CITicketRepository;
import com.bandwidth.planner.repository.TeamMemberRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

@Service
@Transactional
public class AssignmentService {

    private final AssignmentRepository assignmentRepo;
    private final TeamMemberRepository memberRepo;
    private final CITicketRepository ticketRepo;
    private final BandwidthService bandwidthService;
    private final ProficiencyService proficiencyService;

    public AssignmentService(AssignmentRepository assignmentRepo,
                             TeamMemberRepository memberRepo,
                             CITicketRepository ticketRepo,
                             BandwidthService bandwidthService,
                             ProficiencyService proficiencyService) {
        this.assignmentRepo = assignmentRepo;
        this.memberRepo = memberRepo;
        this.ticketRepo = ticketRepo;
        this.bandwidthService = bandwidthService;
        this.proficiencyService = proficiencyService;
    }

    public AssignmentResponse create(CreateAssignmentRequest request) {
        TeamMember member = memberRepo.findById(request.teamMemberId())
                .orElseThrow(() -> new ResourceNotFoundException("Team member not found: " + request.teamMemberId()));
        CITicket ticket = ticketRepo.findById(request.ciTicketId())
                .orElseThrow(() -> new ResourceNotFoundException("CI ticket not found: " + request.ciTicketId()));

        if (ticket.getRomSize() != null && ticket.getRomSize().isRequiresDecomposition()) {
            throw new DecompositionRequiredException(
                    "Cannot assign to ticket '" + ticket.getTitle() + "': size " +
                    ticket.getRomSize().name() + " requires phase decomposition before assignment");
        }

        int remaining = bandwidthService.computeRemainingPool(ticket.getStartDate(), ticket.getEndDate());
        if (remaining < request.allocationPercentage()) {
            throw new IllegalArgumentException(
                    "Assignment would breach team capacity reserve: remaining assignable pool is " +
                    remaining + "%, requested " + request.allocationPercentage() + "%" +
                    " (shortfall: " + (request.allocationPercentage() - remaining) + "%)");
        }

        assignmentRepo.findByTeamMemberIdAndCiTicketId(request.teamMemberId(), request.ciTicketId())
                .ifPresent(a -> { throw new ConflictException("Assignment already exists for this member and ticket"); });

        Assignment assignment = new Assignment();
        assignment.setTeamMember(member);
        assignment.setCiTicket(ticket);
        assignment.setAllocationPercentage(request.allocationPercentage());
        assignment = assignmentRepo.save(assignment);

        double matchScore = proficiencyService.computeMatchScore(member.getId(), ticket.getId());
        List<ApiWarning> warnings = checkOverAllocation(member, ticket, null);

        return AssignmentMapper.toResponse(assignment, matchScore, warnings);
    }

    public AssignmentResponse update(String id, UpdateAssignmentRequest request) {
        Assignment assignment = assignmentRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Assignment not found: " + id));

        assignment.setAllocationPercentage(request.allocationPercentage());
        assignment = assignmentRepo.save(assignment);

        double matchScore = proficiencyService.computeMatchScore(
                assignment.getTeamMember().getId(), assignment.getCiTicket().getId());
        List<ApiWarning> warnings = checkOverAllocation(
                assignment.getTeamMember(), assignment.getCiTicket(), null);

        return AssignmentMapper.toResponse(assignment, matchScore, warnings);
    }

    public void delete(String id) {
        Assignment assignment = assignmentRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Assignment not found: " + id));
        assignmentRepo.delete(assignment);
    }

    private List<ApiWarning> checkOverAllocation(TeamMember member, CITicket ticket, String excludeId) {
        List<ApiWarning> warnings = new ArrayList<>();

        int totalAllocation = assignmentRepo
                .findOverlappingActiveAssignments(member.getId(), ticket.getStartDate(), ticket.getEndDate())
                .stream()
                .filter(a -> excludeId == null || !excludeId.equals(a.getId()))
                .mapToInt(Assignment::getAllocationPercentage)
                .sum();

        int available = 100 - totalAllocation;
        if (available < 0) {
            warnings.add(new ApiWarning(
                    "OVER_ALLOCATION",
                    member.getName() + " is over-allocated by " + (-available) + "% during " +
                            ticket.getStartDate() + " to " + ticket.getEndDate(),
                    new ApiWarning.DateRange(ticket.getStartDate().toString(), ticket.getEndDate().toString()),
                    totalAllocation
            ));
        }

        return warnings;
    }
}
