import { db } from "@/lib/db";
import { assignments, teamMembers, ciTickets } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";
import type { CreateAssignmentInput, UpdateAssignmentInput } from "@/lib/validators/assignment";
import { computeProficiencyMatchScore } from "./proficiency";
import { computeAvailableBandwidth } from "./bandwidth";
import type { ApiWarning } from "@/types";

function buildOverAllocationWarning(
  totalAllocated: number,
  startDate: string,
  endDate: string
): ApiWarning {
  return {
    type: "OVER_ALLOCATION",
    message: `Total allocation is ${totalAllocated}% (exceeds 100%)`,
    dateRange: { start: startDate, end: endDate },
    totalAllocation: totalAllocated,
  };
}

export async function createAssignment(input: CreateAssignmentInput) {
  // Verify team member exists
  const memberRows = await db
    .select()
    .from(teamMembers)
    .where(eq(teamMembers.id, input.teamMemberId))
    .limit(1);
  if (memberRows.length === 0) {
    return { error: "NOT_FOUND" as const, message: "Team member not found" };
  }

  // Verify ticket exists
  const ticketRows = await db
    .select()
    .from(ciTickets)
    .where(eq(ciTickets.id, input.ciTicketId))
    .limit(1);
  if (ticketRows.length === 0) {
    return { error: "NOT_FOUND" as const, message: "CI ticket not found" };
  }

  // Check for existing assignment
  const existing = await db
    .select()
    .from(assignments)
    .where(
      and(
        eq(assignments.teamMemberId, input.teamMemberId),
        eq(assignments.ciTicketId, input.ciTicketId)
      )
    )
    .limit(1);

  if (existing.length > 0) {
    return { error: "CONFLICT" as const, message: "Assignment already exists for this member/ticket pair" };
  }

  const ticket = ticketRows[0];
  const proficiencyMatchScore = await computeProficiencyMatchScore(
    input.teamMemberId,
    input.ciTicketId
  );

  const now = new Date().toISOString();
  const inserted = await db.insert(assignments).values({
    teamMemberId: input.teamMemberId,
    ciTicketId: input.ciTicketId,
    allocationPercentage: input.allocationPercentage,
    createdAt: now,
    updatedAt: now,
  }).returning();

  // Check for over-allocation
  const bandwidth = await computeAvailableBandwidth(
    input.teamMemberId,
    ticket.startDate,
    ticket.endDate
  );

  const warnings: ApiWarning[] = [];
  if (bandwidth.isOverAllocated) {
    warnings.push(
      buildOverAllocationWarning(bandwidth.totalAllocated, ticket.startDate, ticket.endDate)
    );
  }

  return {
    data: {
      id: inserted[0].id,
      teamMember: { id: memberRows[0].id, name: memberRows[0].name },
      ciTicket: { id: ticket.id, title: ticket.title },
      allocationPercentage: inserted[0].allocationPercentage,
      proficiencyMatchScore,
      createdAt: inserted[0].createdAt,
    },
    warnings,
  };
}

export async function updateAssignment(id: string, input: UpdateAssignmentInput) {
  const existing = await db.select().from(assignments).where(eq(assignments.id, id)).limit(1);
  if (existing.length === 0) {
    return { error: "NOT_FOUND" as const, message: "Assignment not found" };
  }

  await db
    .update(assignments)
    .set({
      allocationPercentage: input.allocationPercentage,
      updatedAt: new Date().toISOString(),
    })
    .where(eq(assignments.id, id));

  const assignment = existing[0];
  const ticketRows = await db
    .select()
    .from(ciTickets)
    .where(eq(ciTickets.id, assignment.ciTicketId))
    .limit(1);

  const bandwidth = await computeAvailableBandwidth(
    assignment.teamMemberId,
    ticketRows[0].startDate,
    ticketRows[0].endDate
  );

  const warnings: ApiWarning[] = [];
  if (bandwidth.isOverAllocated) {
    warnings.push(
      buildOverAllocationWarning(bandwidth.totalAllocated, ticketRows[0].startDate, ticketRows[0].endDate)
    );
  }

  const updated = await db.select().from(assignments).where(eq(assignments.id, id)).limit(1);
  return { data: updated[0], warnings };
}

export async function deleteAssignment(id: string) {
  const existing = await db.select().from(assignments).where(eq(assignments.id, id)).limit(1);
  if (existing.length === 0) {
    return { error: "NOT_FOUND" as const, message: "Assignment not found" };
  }

  await db.delete(assignments).where(eq(assignments.id, id));
  return { data: null };
}
