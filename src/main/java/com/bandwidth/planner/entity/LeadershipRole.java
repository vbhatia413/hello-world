package com.bandwidth.planner.entity;

import com.bandwidth.planner.entity.enums.LeadershipRoleType;
import jakarta.persistence.*;
import java.util.UUID;

@Entity
@Table(name = "leadership_role")
public class LeadershipRole {

    @Id
    @Column(length = 36)
    private String id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "team_member_id", nullable = false)
    private TeamMember teamMember;

    @Enumerated(EnumType.STRING)
    @Column(name = "role_type", nullable = false, length = 50)
    private LeadershipRoleType roleType;

    @Column(name = "capacity_percentage", nullable = false)
    private int capacityPercentage;

    @PrePersist
    protected void onCreate() {
        if (id == null) id = UUID.randomUUID().toString();
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public TeamMember getTeamMember() { return teamMember; }
    public void setTeamMember(TeamMember teamMember) { this.teamMember = teamMember; }

    public LeadershipRoleType getRoleType() { return roleType; }
    public void setRoleType(LeadershipRoleType roleType) { this.roleType = roleType; }

    public int getCapacityPercentage() { return capacityPercentage; }
    public void setCapacityPercentage(int capacityPercentage) { this.capacityPercentage = capacityPercentage; }
}
