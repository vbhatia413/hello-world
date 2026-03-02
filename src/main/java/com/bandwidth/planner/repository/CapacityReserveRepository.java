package com.bandwidth.planner.repository;

import com.bandwidth.planner.entity.CapacityReserveConfiguration;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CapacityReserveRepository extends JpaRepository<CapacityReserveConfiguration, String> {
}
