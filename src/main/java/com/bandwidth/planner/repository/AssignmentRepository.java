package com.bandwidth.planner.repository;

import com.bandwidth.planner.entity.Assignment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface AssignmentRepository extends JpaRepository<Assignment, String> {
    Optional<Assignment> findByTeamMemberIdAndCiTicketIdAndCategoryIsNull(String teamMemberId, String ciTicketId);
    Optional<Assignment> findByTeamMemberIdAndCiTicketIdAndCategoryId(String teamMemberId, String ciTicketId, String categoryId);
    List<Assignment> findByTeamMemberId(String teamMemberId);
    List<Assignment> findByCiTicketId(String ciTicketId);

    @Query("SELECT a FROM Assignment a WHERE a.teamMember.id = :memberId " +
           "AND COALESCE(a.startDate, a.ciTicket.startDate) <= :endDate " +
           "AND COALESCE(a.endDate, a.ciTicket.endDate) >= :startDate " +
           "AND a.ciTicket.status IN ('OPEN', 'IN_PROGRESS')")
    List<Assignment> findOverlappingActiveAssignments(
            @Param("memberId") String memberId,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate);

    @Query("SELECT COALESCE(SUM(a.allocationPercentage), 0) FROM Assignment a " +
           "WHERE COALESCE(a.startDate, a.ciTicket.startDate) <= :endDate " +
           "AND COALESCE(a.endDate, a.ciTicket.endDate) >= :startDate " +
           "AND a.ciTicket.status IN ('OPEN', 'IN_PROGRESS')")
    int sumOverlappingActiveAllocations(
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate);

    @Query("SELECT a FROM Assignment a " +
           "WHERE COALESCE(a.startDate, a.ciTicket.startDate) <= :endDate " +
           "AND COALESCE(a.endDate, a.ciTicket.endDate) >= :startDate " +
           "AND a.ciTicket.status IN ('OPEN', 'IN_PROGRESS') " +
           "AND a.ciTicket.id NOT IN :excludedTicketIds")
    List<Assignment> findOverlappingActiveAssignmentsExcluding(
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate,
            @Param("excludedTicketIds") List<String> excludedTicketIds);
}
