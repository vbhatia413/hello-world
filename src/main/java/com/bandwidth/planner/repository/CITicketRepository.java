package com.bandwidth.planner.repository;

import com.bandwidth.planner.entity.CITicket;
import com.bandwidth.planner.entity.enums.TicketStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface CITicketRepository extends JpaRepository<CITicket, String> {
    List<CITicket> findByStatus(TicketStatus status);

    @Query("SELECT t FROM CITicket t JOIN t.ticketComponents tc WHERE tc.component.id = :componentId")
    List<CITicket> findByComponentId(@Param("componentId") String componentId);

    @Query("SELECT t FROM CITicket t WHERE t.startDate <= :endDate AND t.endDate >= :startDate")
    List<CITicket> findOverlapping(@Param("startDate") LocalDate startDate, @Param("endDate") LocalDate endDate);

    @Query("SELECT DISTINCT t FROM CITicket t LEFT JOIN FETCH t.assignments WHERE " +
           "t.startDate <= :endDate AND t.endDate >= :startDate " +
           "AND t.status IN ('OPEN', 'IN_PROGRESS')")
    List<CITicket> findActiveOverlapping(
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate);

    @Query("SELECT DISTINCT t FROM CITicket t LEFT JOIN FETCH t.ticketComponents tc LEFT JOIN FETCH tc.component LEFT JOIN FETCH t.assignments a LEFT JOIN FETCH a.teamMember")
    List<CITicket> findAllWithDetails();

    @Query("SELECT t FROM CITicket t LEFT JOIN FETCH t.ticketComponents tc LEFT JOIN FETCH tc.component LEFT JOIN FETCH t.assignments a LEFT JOIN FETCH a.teamMember WHERE t.id = :id")
    Optional<CITicket> findByIdWithDetails(@Param("id") String id);

    long countByCategoryId(String categoryId);
}
