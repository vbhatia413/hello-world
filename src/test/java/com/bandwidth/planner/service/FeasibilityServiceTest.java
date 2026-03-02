package com.bandwidth.planner.service;

import com.bandwidth.planner.dto.request.FeasibilityRequest;
import com.bandwidth.planner.dto.response.FeasibilityResponse;
import com.bandwidth.planner.exception.DecompositionRequiredException;
import com.bandwidth.planner.repository.AssignmentRepository;
import com.bandwidth.planner.repository.CITicketRepository;
import com.bandwidth.planner.repository.ComponentRepository;
import com.bandwidth.planner.repository.ProficiencyRepository;
import com.bandwidth.planner.repository.TeamMemberRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class FeasibilityServiceTest {

    @Mock private TeamMemberRepository memberRepo;
    @Mock private ComponentRepository componentRepo;
    @Mock private ProficiencyRepository proficiencyRepo;
    @Mock private AssignmentRepository assignmentRepo;
    @Mock private CITicketRepository ticketRepo;
    @Mock private BandwidthService bandwidthService;
    @Mock private ProficiencyService proficiencyService;
    @InjectMocks private FeasibilityService feasibilityService;

    @Test
    void assess_withXxlRomSize_throwsDecompositionRequired() {
        FeasibilityRequest request = new FeasibilityRequest(
                List.of("comp1"), "2026-03-01", "2026-06-01", 100, "XXL");

        assertThrows(DecompositionRequiredException.class,
                () -> feasibilityService.assess(request));
    }

    @Test
    void assess_withXxxlRomSize_throwsDecompositionRequired() {
        FeasibilityRequest request = new FeasibilityRequest(
                List.of("comp1"), "2026-03-01", "2026-06-01", 100, "XXXL");

        assertThrows(DecompositionRequiredException.class,
                () -> feasibilityService.assess(request));
    }

    @Test
    void assess_withValidRomSize_includesRomProjection() {
        FeasibilityRequest request = new FeasibilityRequest(
                List.of("comp1"), "2026-03-01", "2026-06-01", 100, "M");

        when(memberRepo.findAll()).thenReturn(List.of());
        when(bandwidthService.computeRemainingPool(any(), any())).thenReturn(300);

        FeasibilityResponse response = feasibilityService.assess(request);

        assertNotNull(response.data().romProjection());
        assertEquals("M", response.data().romProjection().size());
        assertEquals(20, response.data().romProjection().minLoeDays());
        assertFalse(response.data().romProjection().requiresDecomposition());
    }

    @Test
    void assess_withNoRomSize_romProjectionIsNull() {
        FeasibilityRequest request = new FeasibilityRequest(
                List.of("comp1"), "2026-03-01", "2026-06-01", 100, null);

        when(memberRepo.findAll()).thenReturn(List.of());
        when(bandwidthService.computeRemainingPool(any(), any())).thenReturn(300);

        FeasibilityResponse response = feasibilityService.assess(request);

        assertNull(response.data().romProjection());
    }
}
