import { db } from "@/lib/db";
import { teamMembers, assignments, ciTickets } from "@/lib/db/schema";
import { eq, and, or, lte, gte } from "drizzle-orm";

/**
 * Compute available bandwidth for a team member in a date range.
 * Available = 100 - housekeeping - SUM(overlapping assignment allocations)
 */
export async function computeAvailableBandwidth(
  teamMemberId: string,
  startDate: string,
  endDate: string,
  excludeAssignmentId?: string
): Promise<{
  housekeepingAllocation: number;
  totalAllocated: number;
  availableBandwidth: number;
  isOverAllocated: boolean;
  ticketAllocations: {
    ciTicketId: string;
    ciTicketTitle: string;
    allocationPercentage: number;
    startDate: string;
    endDate: string;
  }[];
}> {
  const memberRows = await db
    .select()
    .from(teamMembers)
    .where(eq(teamMembers.id, teamMemberId))
    .limit(1);

  if (memberRows.length === 0) {
    return {
      housekeepingAllocation: 0,
      totalAllocated: 0,
      availableBandwidth: 100,
      isOverAllocated: false,
      ticketAllocations: [],
    };
  }

  const member = memberRows[0];

  // Find all assignments for this member that overlap with the date range
  // Overlap: ticket.startDate <= endDate AND ticket.endDate >= startDate
  const overlappingAssignments = await db
    .select({
      assignmentId: assignments.id,
      ciTicketId: ciTickets.id,
      ciTicketTitle: ciTickets.title,
      allocationPercentage: assignments.allocationPercentage,
      ticketStartDate: ciTickets.startDate,
      ticketEndDate: ciTickets.endDate,
      ticketStatus: ciTickets.status,
    })
    .from(assignments)
    .innerJoin(ciTickets, eq(assignments.ciTicketId, ciTickets.id))
    .where(
      and(
        eq(assignments.teamMemberId, teamMemberId),
        lte(ciTickets.startDate, endDate),
        gte(ciTickets.endDate, startDate),
        // Only consider active tickets (not completed/cancelled)
        or(eq(ciTickets.status, "OPEN"), eq(ciTickets.status, "IN_PROGRESS"))
      )
    );

  const filteredAssignments = excludeAssignmentId
    ? overlappingAssignments.filter((a) => a.assignmentId !== excludeAssignmentId)
    : overlappingAssignments;

  const totalAllocated =
    member.housekeepingAllocation +
    filteredAssignments.reduce((sum, a) => sum + a.allocationPercentage, 0);

  return {
    housekeepingAllocation: member.housekeepingAllocation,
    totalAllocated,
    availableBandwidth: 100 - totalAllocated,
    isOverAllocated: totalAllocated > 100,
    ticketAllocations: filteredAssignments.map((a) => ({
      ciTicketId: a.ciTicketId,
      ciTicketTitle: a.ciTicketTitle,
      allocationPercentage: a.allocationPercentage,
      startDate: a.ticketStartDate,
      endDate: a.ticketEndDate,
    })),
  };
}
