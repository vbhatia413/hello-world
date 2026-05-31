package com.bandwidth.planner.service;

import com.bandwidth.planner.entity.CITicket;
import com.bandwidth.planner.entity.CITicketComponent;
import com.bandwidth.planner.entity.Component;
import com.bandwidth.planner.entity.Proficiency;
import com.bandwidth.planner.entity.enums.ProficiencyLevel;
import com.bandwidth.planner.repository.CITicketRepository;
import com.bandwidth.planner.repository.ProficiencyRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ProficiencyServiceTest {

    @Mock private ProficiencyRepository proficiencyRepo;
    @Mock private CITicketRepository ticketRepo;
    @InjectMocks private ProficiencyService proficiencyService;

    @Test
    void computeMatchScore_expertInAllComponents() {
        Component c1 = makeComponent("c1", "Frontend");
        Component c2 = makeComponent("c2", "Backend");

        CITicket ticket = new CITicket();
        ticket.setId("t1");
        CITicketComponent tc1 = new CITicketComponent(); tc1.setComponent(c1); tc1.setCiTicket(ticket);
        CITicketComponent tc2 = new CITicketComponent(); tc2.setComponent(c2); tc2.setCiTicket(ticket);
        ticket.getTicketComponents().addAll(List.of(tc1, tc2));

        Proficiency p1 = makeProf(c1, ProficiencyLevel.EXPERT);
        Proficiency p2 = makeProf(c2, ProficiencyLevel.EXPERT);

        when(ticketRepo.findById("t1")).thenReturn(Optional.of(ticket));
        when(proficiencyRepo.findByTeamMemberId("m1")).thenReturn(List.of(p1, p2));

        double score = proficiencyService.computeMatchScore("m1", "t1");
        assertEquals(100.0, score);
    }

    @Test
    void computeMatchScore_intermediateInAll() {
        Component c1 = makeComponent("c1", "Frontend");
        Component c2 = makeComponent("c2", "Backend");
        Component c3 = makeComponent("c3", "DB");

        CITicket ticket = new CITicket();
        ticket.setId("t1");
        CITicketComponent tc1 = new CITicketComponent(); tc1.setComponent(c1); tc1.setCiTicket(ticket);
        CITicketComponent tc2 = new CITicketComponent(); tc2.setComponent(c2); tc2.setCiTicket(ticket);
        CITicketComponent tc3 = new CITicketComponent(); tc3.setComponent(c3); tc3.setCiTicket(ticket);
        ticket.getTicketComponents().addAll(List.of(tc1, tc2, tc3));

        Proficiency p1 = makeProf(c1, ProficiencyLevel.INTERMEDIATE);
        Proficiency p2 = makeProf(c2, ProficiencyLevel.INTERMEDIATE);
        Proficiency p3 = makeProf(c3, ProficiencyLevel.INTERMEDIATE);

        when(ticketRepo.findById("t1")).thenReturn(Optional.of(ticket));
        when(proficiencyRepo.findByTeamMemberId("m1")).thenReturn(List.of(p1, p2, p3));

        double score = proficiencyService.computeMatchScore("m1", "t1");
        assertEquals(66.7, score);
    }

    @Test
    void computeMatchScore_noRelevantProficiencies() {
        Component c1 = makeComponent("c1", "Frontend");
        Component c2 = makeComponent("c2", "Unrelated");

        CITicket ticket = new CITicket();
        ticket.setId("t1");
        CITicketComponent tc1 = new CITicketComponent(); tc1.setComponent(c1); tc1.setCiTicket(ticket);
        ticket.getTicketComponents().add(tc1);

        Proficiency p = makeProf(c2, ProficiencyLevel.EXPERT);

        when(ticketRepo.findById("t1")).thenReturn(Optional.of(ticket));
        when(proficiencyRepo.findByTeamMemberId("m1")).thenReturn(List.of(p));

        double score = proficiencyService.computeMatchScore("m1", "t1");
        assertEquals(0.0, score);
    }

    @Test
    void computeMatchScoreForComponents_mixedLevels() {
        Component c1 = makeComponent("c1", "Frontend");
        Component c2 = makeComponent("c2", "Backend");

        Proficiency p1 = makeProf(c1, ProficiencyLevel.EXPERT);    // 3
        Proficiency p2 = makeProf(c2, ProficiencyLevel.BEGINNER);  // 1

        when(proficiencyRepo.findByTeamMemberId("m1")).thenReturn(List.of(p1, p2));

        // (3+1) / (2*3) * 100 = 66.7
        double score = proficiencyService.computeMatchScoreForComponents("m1", Set.of("c1", "c2"));
        assertEquals(66.7, score);
    }

    private Component makeComponent(String id, String name) {
        Component c = new Component();
        c.setId(id);
        c.setName(name);
        return c;
    }

    private Proficiency makeProf(Component component, ProficiencyLevel level) {
        Proficiency p = new Proficiency();
        p.setComponent(component);
        p.setLevel(level);
        return p;
    }
}
