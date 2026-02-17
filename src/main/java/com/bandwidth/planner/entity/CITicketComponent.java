package com.bandwidth.planner.entity;

import jakarta.persistence.*;
import java.util.Objects;
import java.util.UUID;

@Entity
@Table(name = "ci_ticket_component", uniqueConstraints = {
        @UniqueConstraint(columnNames = {"ci_ticket_id", "component_id"})
})
public class CITicketComponent {

    @Id
    @Column(length = 36)
    private String id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "ci_ticket_id", nullable = false)
    private CITicket ciTicket;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "component_id", nullable = false)
    private Component component;

    @PrePersist
    protected void onCreate() {
        if (id == null) id = UUID.randomUUID().toString();
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public CITicket getCiTicket() { return ciTicket; }
    public void setCiTicket(CITicket ciTicket) { this.ciTicket = ciTicket; }

    public Component getComponent() { return component; }
    public void setComponent(Component component) { this.component = component; }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (o == null || getClass() != o.getClass()) return false;
        CITicketComponent that = (CITicketComponent) o;
        return id != null && Objects.equals(id, that.id);
    }

    @Override
    public int hashCode() {
        return getClass().hashCode();
    }
}
