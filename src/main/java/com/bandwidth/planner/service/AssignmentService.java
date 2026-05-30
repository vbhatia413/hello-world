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
import com.bandwidth.planner.entity.TicketCategory;
import com.bandwidth.planner.mapper.AssignmentMapper;
import com.bandwidth.planner.repository.AssignmentRepository;
import com.bandwidth.planner.repository.CITicketRepository;
import com.bandwidth.planner.repository.TeamMemberRepository;
import com.bandwidth.planner.repository.TicketCategoryRepository;
import com.bandwidth.planner.util.WorkingDayUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Service
@Transactional
public class AssignmentService {

    private final AssignmentRepository assignmentRepo;
    private final TeamMemberRepository memberRepo;
    private final CITicketRepository ticketRepo;
    private final TicketCategoryRepository categoryRepo;
    private final BandwidthService bandwidthService;
    private final ProficiencyService proficiencyService;

    public AssignmentService(AssignmentRepository assignmentRepo,
                             TeamMemberRepository memberRepo,
                             CITicketRepository ticketRepo,
                             TicketCategoryRepository categoryRepo,
                             BandwidthService bandwidthService,
                             ProficiencyService proficiencyService) {
        this.assignmentRepo = assignmentRepo;
        this.memberRepo = memberRepo;
        this.ticketRepo = ticketRepo;
        this.categoryRepo = categoryRepo;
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

        LocalDate assignStart = LocalDate.parse(request.startDate());
        LocalDate assignEnd = LocalDate.parse(request.endDate());
        validateAssignmentDates(assignStart, assignEnd, ticket);

        int span = WorkingDayUtils.countWorkingDays(assignStart, assignEnd);
        int allocationPct = span > 0 ? (int) Math.round(request.loeDays() * 100.0 / span) : 100;
        allocationPct = Math.min(allocationPct, 100);

        if (!request.bypassPoolCheck()) {
            int remaining = bandwidthService.computeRemainingPool(assignStart, assignEnd);
            if (remaining < allocationPct) {
                throw new IllegalArgumentException(
                        "Assignment would breach team capacity reserve: remaining assignable pool is " +
                        remaining + "%, requested " + allocationPct + "%" +
                        " (shortfall: " + (allocationPct - remaining) + "%)");
            }
        }

        boolean hasCategoryId = request.categoryId() != null && !request.categoryId().isBlank();
        if (hasCategoryId) {
            assignmentRepo.findByTeamMemberIdAndCiTicketIdAndCategoryId(
                    request.teamMemberId(), request.ciTicketId(), request.categoryId())
                    .ifPresent(a -> { throw new ConflictException("Assignment already exists for this member, ticket, and category"); });
        } else {
            assignmentRepo.findByTeamMemberIdAndCiTicketIdAndCategoryIsNull(
                    request.teamMemberId(), request.ciTicketId())
                    .ifPresent(a -> { throw new ConflictException("An uncategorized assignment already exists for this member and ticket"); });
        }

        Assignment assignment = new Assignment();
        assignment.setTeamMember(member);
        assignment.setCiTicket(ticket);
        assignment.setCommittedDays(request.loeDays());
        assignment.setAllocationPercentage(allocationPct);
        assignment.setStartDate(assignStart);
        assignment.setEndDate(assignEnd);
        if (request.categoryId() != null && !request.categoryId().isBlank()) {
            TicketCategory category = categoryRepo.findById(request.categoryId())
                    .orElseThrow(() -> new ResourceNotFoundException("Category not found: " + request.categoryId()));
            assignment.setCategory(category);
        }
        assignment = assignmentRepo.save(assignment);

        double matchScore = proficiencyService.computeMatchScore(member.getId(), ticket.getId());
        List<ApiWarning> warnings = checkOverAllocation(member, assignStart, assignEnd, null);

        return AssignmentMapper.toResponse(assignment, matchScore, warnings);
    }

    public AssignmentResponse update(String id, UpdateAssignmentRequest request) {
        Assignment assignment = assignmentRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Assignment not found: " + id));

        CITicket ticket = assignment.getCiTicket();
        LocalDate effectiveStart = request.startDate() != null
                ? LocalDate.parse(request.startDate())
                : (assignment.getStartDate() != null ? assignment.getStartDate() : ticket.getStartDate());
        LocalDate effectiveEnd = request.endDate() != null
                ? LocalDate.parse(request.endDate())
                : (assignment.getEndDate() != null ? assignment.getEndDate() : ticket.getEndDate());

        if (request.startDate() != null || request.endDate() != null) {
            validateAssignmentDates(effectiveStart, effectiveEnd, ticket);
        }

        int updatedLoeDays = request.loeDays() != null ? request.loeDays()
                : (assignment.getCommittedDays() != null ? assignment.getCommittedDays() : 0);
        int updatedSpan = WorkingDayUtils.countWorkingDays(effectiveStart, effectiveEnd);
        int updatedAllocPct = updatedSpan > 0 ? (int) Math.round(updatedLoeDays * 100.0 / updatedSpan) : 100;
        assignment.setCommittedDays(updatedLoeDays);
        assignment.setAllocationPercentage(Math.min(updatedAllocPct, 100));
        assignment.setStartDate(effectiveStart);
        assignment.setEndDate(effectiveEnd);
        if (request.categoryId() != null) {
            if (request.categoryId().isBlank()) {
                assignment.setCategory(null);
            } else {
                TicketCategory category = categoryRepo.findById(request.categoryId())
                        .orElseThrow(() -> new ResourceNotFoundException("Category not found: " + request.categoryId()));
                assignment.setCategory(category);
            }
        }
        assignment = assignmentRepo.save(assignment);

        double matchScore = proficiencyService.computeMatchScore(
                assignment.getTeamMember().getId(), ticket.getId());
        List<ApiWarning> warnings = checkOverAllocation(
                assignment.getTeamMember(), effectiveStart, effectiveEnd, id);

        return AssignmentMapper.toResponse(assignment, matchScore, warnings);
    }

    public void delete(String id) {
        Assignment assignment = assignmentRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Assignment not found: " + id));
        assignmentRepo.delete(assignment);
    }

    private void validateAssignmentDates(LocalDate assignStart, LocalDate assignEnd, CITicket ticket) {
        if (assignStart.isBefore(ticket.getStartDate())) {
            throw new IllegalArgumentException(
                    "Assignment start date (" + assignStart + ") cannot be before ticket start date (" + ticket.getStartDate() + ")");
        }
        if (assignEnd.isAfter(ticket.getEndDate())) {
            throw new IllegalArgumentException(
                    "Assignment end date (" + assignEnd + ") cannot exceed ticket end date (" + ticket.getEndDate() + ")");
        }
    }

    private List<ApiWarning> checkOverAllocation(TeamMember member, LocalDate startDate, LocalDate endDate, String excludeId) {
        List<ApiWarning> warnings = new ArrayList<>();

        int totalAllocation = assignmentRepo
                .findOverlappingActiveAssignments(member.getId(), startDate, endDate)
                .stream()
                .filter(a -> excludeId == null || !excludeId.equals(a.getId()))
                .mapToInt(Assignment::getAllocationPercentage)
                .sum();

        int available = 100 - totalAllocation;
        if (available < 0) {
            warnings.add(new ApiWarning(
                    "OVER_ALLOCATION",
                    member.getName() + " is over-allocated by " + (-available) + "% during " +
                            startDate + " to " + endDate,
                    new ApiWarning.DateRange(startDate.toString(), endDate.toString()),
                    totalAllocation
            ));
        }

        return warnings;
    }
}
