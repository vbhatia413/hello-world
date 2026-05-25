package com.bandwidth.planner.entity;

import com.bandwidth.planner.entity.enums.ComplexityFlag;
import com.bandwidth.planner.entity.enums.RomSize;
import com.bandwidth.planner.entity.enums.TicketStatus;
import jakarta.persistence.*;
import java.time.Instant;
import java.time.LocalDate;
import java.util.HashSet;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;

@Entity
@Table(name = "ci_ticket")
public class CITicket {

    @Id
    @Column(length = 36)
    private String id;

    @Column(nullable = false, length = 200)
    private String title;

    @Column(length = 2000)
    private String description;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "ci_ticket_category", joinColumns = @JoinColumn(name = "ci_ticket_id"))
    @Column(name = "category", length = 100)
    private Set<String> categories = new LinkedHashSet<>();

    @Column(nullable = false)
    private LocalDate startDate;

    @Column(nullable = false)
    private LocalDate endDate;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private TicketStatus status = TicketStatus.OPEN;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 10)
    private RomSize romSize;

    @ElementCollection(targetClass = ComplexityFlag.class, fetch = FetchType.EAGER)
    @CollectionTable(name = "ci_ticket_complexity_flag", joinColumns = @JoinColumn(name = "ci_ticket_id"))
    @Enumerated(EnumType.STRING)
    @Column(name = "flag", length = 50)
    private Set<ComplexityFlag> complexityFlags = new HashSet<>();

    @Column(nullable = false, updatable = false)
    private Instant createdAt;

    @Column(nullable = false)
    private Instant updatedAt;

    @OneToMany(mappedBy = "ciTicket", cascade = CascadeType.ALL, orphanRemoval = true)
    private Set<CITicketComponent> ticketComponents = new HashSet<>();

    @OneToMany(mappedBy = "ciTicket", cascade = CascadeType.ALL, orphanRemoval = true)
    private Set<Assignment> assignments = new HashSet<>();

    @PrePersist
    protected void onCreate() {
        if (id == null) id = UUID.randomUUID().toString();
        createdAt = Instant.now();
        updatedAt = Instant.now();
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = Instant.now();
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public Set<String> getCategories() { return categories; }
    public void setCategories(Set<String> categories) {
        this.categories = categories != null ? new LinkedHashSet<>(categories) : new LinkedHashSet<>();
    }

    public LocalDate getStartDate() { return startDate; }
    public void setStartDate(LocalDate startDate) { this.startDate = startDate; }

    public LocalDate getEndDate() { return endDate; }
    public void setEndDate(LocalDate endDate) { this.endDate = endDate; }

    public TicketStatus getStatus() { return status; }
    public void setStatus(TicketStatus status) { this.status = status; }

    public RomSize getRomSize() { return romSize; }
    public void setRomSize(RomSize romSize) { this.romSize = romSize; }

    public Set<ComplexityFlag> getComplexityFlags() { return complexityFlags; }
    public void setComplexityFlags(Set<ComplexityFlag> complexityFlags) {
        this.complexityFlags = complexityFlags != null ? new HashSet<>(complexityFlags) : new HashSet<>();
    }

    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }

    public Set<CITicketComponent> getTicketComponents() { return ticketComponents; }
    public void setTicketComponents(Set<CITicketComponent> ticketComponents) { this.ticketComponents = ticketComponents; }

    public Set<Assignment> getAssignments() { return assignments; }
    public void setAssignments(Set<Assignment> assignments) { this.assignments = assignments; }
}
