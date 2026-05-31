package com.bandwidth.planner.repository;

import com.bandwidth.planner.entity.TeamMember;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;
import java.util.Optional;

public interface TeamMemberRepository extends JpaRepository<TeamMember, String> {
    Optional<TeamMember> findByEmailIgnoreCase(String email);

    @Query("SELECT DISTINCT m FROM TeamMember m LEFT JOIN FETCH m.proficiencies p LEFT JOIN FETCH p.component")
    List<TeamMember> findAllWithProficiencies();

    @Query("SELECT m FROM TeamMember m LEFT JOIN FETCH m.proficiencies p LEFT JOIN FETCH p.component WHERE m.id = :id")
    Optional<TeamMember> findByIdWithProficiencies(String id);
}
