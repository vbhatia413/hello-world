package com.bandwidth.planner.repository;

import com.bandwidth.planner.entity.CITicketComponent;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface CITicketComponentRepository extends JpaRepository<CITicketComponent, String> {
    List<CITicketComponent> findByCiTicketId(String ciTicketId);
    List<CITicketComponent> findByComponentId(String componentId);
}
