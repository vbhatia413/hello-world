package com.bandwidth.planner.repository;

import com.bandwidth.planner.entity.Component;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface ComponentRepository extends JpaRepository<Component, String> {
    Optional<Component> findByNameIgnoreCase(String name);
}
