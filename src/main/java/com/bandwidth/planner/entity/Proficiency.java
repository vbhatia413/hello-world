package com.bandwidth.planner.entity;

import com.bandwidth.planner.entity.enums.ProficiencyLevel;
import jakarta.persistence.*;
import java.util.UUID;

@Entity
@Table(name = "proficiency", uniqueConstraints = {
        @UniqueConstraint(columnNames = {"team_member_id", "component_id"})
})
public class Proficiency {

    @Id
    @Column(length = 36)
    private String id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "team_member_id", nullable = false)
    private TeamMember teamMember;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "component_id", nullable = false)
    private Component component;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ProficiencyLevel level;

    @PrePersist
    protected void onCreate() {
        if (id == null) id = UUID.randomUUID().toString();
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public TeamMember getTeamMember() { return teamMember; }
    public void setTeamMember(TeamMember teamMember) { this.teamMember = teamMember; }

    public Component getComponent() { return component; }
    public void setComponent(Component component) { this.component = component; }

    public ProficiencyLevel getLevel() { return level; }
    public void setLevel(ProficiencyLevel level) { this.level = level; }
}
