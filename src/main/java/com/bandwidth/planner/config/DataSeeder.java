package com.bandwidth.planner.config;

import com.bandwidth.planner.entity.*;
import com.bandwidth.planner.entity.enums.ComplexityFlag;
import com.bandwidth.planner.entity.enums.ProficiencyLevel;
import com.bandwidth.planner.entity.enums.RomSize;
import com.bandwidth.planner.entity.enums.TicketStatus;
import com.bandwidth.planner.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.Set;

@Component
public class DataSeeder implements CommandLineRunner {

    private final ComponentRepository componentRepo;
    private final TeamMemberRepository memberRepo;
    private final CITicketRepository ticketRepo;
    private final CapacityReserveRepository reserveRepo;

    public DataSeeder(ComponentRepository componentRepo,
                      TeamMemberRepository memberRepo,
                      CITicketRepository ticketRepo,
                      CapacityReserveRepository reserveRepo) {
        this.componentRepo = componentRepo;
        this.memberRepo = memberRepo;
        this.ticketRepo = ticketRepo;
        this.reserveRepo = reserveRepo;
    }

    @Override
    @Transactional
    public void run(String... args) {
        seedCapacityReserve();
        if (componentRepo.count() > 0) return;
        seedDemoData();
    }

    private void seedCapacityReserve() {
        if (reserveRepo.findById("singleton").isEmpty()) {
            CapacityReserveConfiguration config = new CapacityReserveConfiguration("singleton", 20);
            config.setUpdatedAt(Instant.now());
            reserveRepo.save(config);
        }
    }

    private void seedDemoData() {
        var frontend = createComponent("Frontend", "React/Next.js web application");
        var backendApi = createComponent("Backend API", "REST API endpoints and business logic");
        var database = createComponent("Database", "Data models and migrations");
        var auth = createComponent("Authentication", "User auth and authorization");
        var payments = createComponent("Payments", "Payment processing integration");
        var mobile = createComponent("Mobile App", "React Native mobile application");
        var devops = createComponent("DevOps", "CI/CD pipelines and infrastructure");
        var analytics = createComponent("Analytics", "Data analytics and reporting");

        var alice = createMember("Alice Chen", "Senior Frontend Developer", "alice@example.com",
                Map.of(frontend, ProficiencyLevel.EXPERT, mobile, ProficiencyLevel.INTERMEDIATE, auth, ProficiencyLevel.BEGINNER));

        var bob = createMember("Bob Smith", "Backend Developer", "bob@example.com",
                Map.of(backendApi, ProficiencyLevel.EXPERT, database, ProficiencyLevel.EXPERT, auth, ProficiencyLevel.INTERMEDIATE));

        var carol = createMember("Carol Davis", "Full Stack Developer", "carol@example.com",
                Map.of(frontend, ProficiencyLevel.INTERMEDIATE, backendApi, ProficiencyLevel.INTERMEDIATE,
                        database, ProficiencyLevel.BEGINNER, payments, ProficiencyLevel.EXPERT));

        var dave = createMember("Dave Wilson", "DevOps Engineer", "dave@example.com",
                Map.of(devops, ProficiencyLevel.EXPERT, backendApi, ProficiencyLevel.BEGINNER, database, ProficiencyLevel.INTERMEDIATE));

        var eve = createMember("Eve Martinez", "Data Engineer", "eve@example.com",
                Map.of(analytics, ProficiencyLevel.EXPERT, database, ProficiencyLevel.EXPERT, backendApi, ProficiencyLevel.BEGINNER));

        var ticket1 = createTicket("Homepage Redesign", null,
                LocalDate.of(2026, 2, 15), LocalDate.of(2026, 3, 15),
                TicketStatus.IN_PROGRESS, RomSize.M, Set.of(), List.of(frontend, backendApi));

        var ticket2 = createTicket("Payment Gateway Migration", null,
                LocalDate.of(2026, 2, 20), LocalDate.of(2026, 3, 20),
                TicketStatus.OPEN, RomSize.ML, Set.of(ComplexityFlag.NEEDS_DESIGN_ARCHITECTURE), List.of(payments, backendApi));

        var ticket3 = createTicket("User Auth Overhaul", null,
                LocalDate.of(2026, 3, 1), LocalDate.of(2026, 4, 1),
                TicketStatus.OPEN, RomSize.M, Set.of(ComplexityFlag.MULTIPLE_GROUPS), List.of(auth, backendApi, frontend));

        var ticket4 = createTicket("Analytics Dashboard v2", null,
                LocalDate.of(2026, 3, 10), LocalDate.of(2026, 4, 10),
                TicketStatus.OPEN, RomSize.S, Set.of(), List.of(analytics, database, frontend));

        var ticket5 = createTicket("Mobile App Performance", null,
                LocalDate.of(2026, 2, 10), LocalDate.of(2026, 2, 28),
                TicketStatus.IN_PROGRESS, RomSize.S, Set.of(), List.of(mobile, frontend));

        var ticket6 = createTicket("CI/CD Pipeline Upgrade", null,
                LocalDate.of(2026, 3, 5), LocalDate.of(2026, 3, 25),
                TicketStatus.OPEN, RomSize.XS, Set.of(), List.of(devops));

        createAssignment(alice, ticket1, 40);
        createAssignment(carol, ticket1, 20);
        createAssignment(carol, ticket2, 30);
        createAssignment(bob, ticket2, 25);
        createAssignment(bob, ticket3, 35);
        createAssignment(alice, ticket3, 20);
        createAssignment(eve, ticket4, 50);
        createAssignment(dave, ticket4, 15);
        createAssignment(alice, ticket5, 30);
        createAssignment(dave, ticket6, 40);
    }

    private com.bandwidth.planner.entity.Component createComponent(String name, String description) {
        var c = new com.bandwidth.planner.entity.Component();
        c.setName(name);
        c.setDescription(description);
        return componentRepo.save(c);
    }

    private TeamMember createMember(String name, String role, String email,
                                    Map<com.bandwidth.planner.entity.Component, ProficiencyLevel> profs) {
        var m = new TeamMember();
        m.setName(name);
        m.setRole(role);
        m.setEmail(email);

        profs.forEach((comp, level) -> {
            var p = new Proficiency();
            p.setTeamMember(m);
            p.setComponent(comp);
            p.setLevel(level);
            m.getProficiencies().add(p);
        });

        return memberRepo.save(m);
    }

    private CITicket createTicket(String title, String description, LocalDate start, LocalDate end,
                                  TicketStatus status, RomSize romSize, Set<ComplexityFlag> flags,
                                  List<com.bandwidth.planner.entity.Component> components) {
        var t = new CITicket();
        t.setTitle(title);
        t.setDescription(description);
        t.setStartDate(start);
        t.setEndDate(end);
        t.setStatus(status);
        t.setRomSize(romSize);
        t.setComplexityFlags(flags);

        components.forEach(comp -> {
            var tc = new CITicketComponent();
            tc.setCiTicket(t);
            tc.setComponent(comp);
            t.getTicketComponents().add(tc);
        });

        return ticketRepo.save(t);
    }

    private void createAssignment(TeamMember member, CITicket ticket, int allocation) {
        var a = new Assignment();
        a.setTeamMember(member);
        a.setCiTicket(ticket);
        a.setAllocationPercentage(allocation);
        ticket.getAssignments().add(a);
        ticketRepo.save(ticket);
    }
}
