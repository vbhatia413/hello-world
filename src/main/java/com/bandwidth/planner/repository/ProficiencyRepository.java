package com.bandwidth.planner.repository;

import com.bandwidth.planner.entity.Proficiency;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ProficiencyRepository extends JpaRepository<Proficiency, String> {
    List<Proficiency> findByTeamMemberId(String teamMemberId);
    List<Proficiency> findByComponentId(String componentId);
}
