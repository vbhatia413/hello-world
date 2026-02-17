package com.bandwidth.planner.service;

import com.bandwidth.planner.entity.enums.TicketStatus;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class TicketStatusTest {

    @Test
    void openCanTransitionToInProgress() {
        assertTrue(TicketStatus.OPEN.canTransitionTo(TicketStatus.IN_PROGRESS));
    }

    @Test
    void openCanTransitionToCancelled() {
        assertTrue(TicketStatus.OPEN.canTransitionTo(TicketStatus.CANCELLED));
    }

    @Test
    void openCannotTransitionToCompleted() {
        assertFalse(TicketStatus.OPEN.canTransitionTo(TicketStatus.COMPLETED));
    }

    @Test
    void inProgressCanTransitionToCompleted() {
        assertTrue(TicketStatus.IN_PROGRESS.canTransitionTo(TicketStatus.COMPLETED));
    }

    @Test
    void inProgressCanTransitionToCancelled() {
        assertTrue(TicketStatus.IN_PROGRESS.canTransitionTo(TicketStatus.CANCELLED));
    }

    @Test
    void completedIsTerminal() {
        assertFalse(TicketStatus.COMPLETED.canTransitionTo(TicketStatus.OPEN));
        assertFalse(TicketStatus.COMPLETED.canTransitionTo(TicketStatus.IN_PROGRESS));
        assertFalse(TicketStatus.COMPLETED.canTransitionTo(TicketStatus.CANCELLED));
    }

    @Test
    void cancelledIsTerminal() {
        assertFalse(TicketStatus.CANCELLED.canTransitionTo(TicketStatus.OPEN));
        assertFalse(TicketStatus.CANCELLED.canTransitionTo(TicketStatus.IN_PROGRESS));
        assertFalse(TicketStatus.CANCELLED.canTransitionTo(TicketStatus.COMPLETED));
    }
}
