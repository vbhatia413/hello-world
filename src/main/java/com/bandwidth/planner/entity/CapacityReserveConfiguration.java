package com.bandwidth.planner.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "capacity_reserve_configuration")
public class CapacityReserveConfiguration {

    @Id
    @Column(length = 36)
    private String id;

    @Column(nullable = false)
    private int reservePercentage;

    @Column(nullable = false)
    private Instant updatedAt;

    public CapacityReserveConfiguration() {}

    public CapacityReserveConfiguration(String id, int reservePercentage) {
        this.id = id;
        this.reservePercentage = reservePercentage;
        this.updatedAt = Instant.now();
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = Instant.now();
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public int getReservePercentage() { return reservePercentage; }
    public void setReservePercentage(int reservePercentage) { this.reservePercentage = reservePercentage; }

    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
