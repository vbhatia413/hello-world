package com.bandwidth.planner.service;

import com.bandwidth.planner.entity.CITicket;
import com.bandwidth.planner.entity.Proficiency;
import com.bandwidth.planner.repository.CITicketRepository;
import com.bandwidth.planner.repository.ProficiencyRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true)
public class ProficiencyService {

    private final ProficiencyRepository proficiencyRepo;
    private final CITicketRepository ticketRepo;

    public ProficiencyService(ProficiencyRepository proficiencyRepo, CITicketRepository ticketRepo) {
        this.proficiencyRepo = proficiencyRepo;
        this.ticketRepo = ticketRepo;
    }

    public double computeMatchScore(String teamMemberId, String ciTicketId) {
        CITicket ticket = ticketRepo.findById(ciTicketId).orElse(null);
        if (ticket == null) return 0;

        Set<String> ticketComponentIds = ticket.getTicketComponents().stream()
                .map(tc -> tc.getComponent().getId())
                .collect(Collectors.toSet());

        return computeMatchScoreForComponents(teamMemberId, ticketComponentIds);
    }

    public double computeMatchScoreForComponents(String teamMemberId, Set<String> componentIds) {
        if (componentIds.isEmpty()) return 0;

        List<Proficiency> memberProficiencies = proficiencyRepo.findByTeamMemberId(teamMemberId);

        int totalWeight = memberProficiencies.stream()
                .filter(p -> componentIds.contains(p.getComponent().getId()))
                .mapToInt(p -> p.getLevel().getWeight())
                .sum();

        double score = (double) totalWeight / (componentIds.size() * 3) * 100;
        return Math.round(score * 10) / 10.0;
    }
}
