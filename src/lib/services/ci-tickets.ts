import { db } from "@/lib/db";
import { ciTickets, ciTicketComponents, components, assignments, teamMembers } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import type { CreateCITicketInput, UpdateCITicketInput } from "@/lib/validators/ci-ticket";
import type { TicketStatus, CITicketWithDetails } from "@/types";
import { VALID_STATUS_TRANSITIONS } from "@/types";

async function getTicketWithDetails(ticketId: string): Promise<CITicketWithDetails | null> {
  const ticketRows = await db.select().from(ciTickets).where(eq(ciTickets.id, ticketId)).limit(1);
  if (ticketRows.length === 0) return null;

  const ticket = ticketRows[0];
  const ticketComps = await db
    .select({ id: components.id, name: components.name })
    .from(ciTicketComponents)
    .innerJoin(components, eq(ciTicketComponents.componentId, components.id))
    .where(eq(ciTicketComponents.ciTicketId, ticketId));

  const ticketAssignments = await db
    .select({
      id: assignments.id,
      teamMemberId: teamMembers.id,
      teamMemberName: teamMembers.name,
      allocationPercentage: assignments.allocationPercentage,
    })
    .from(assignments)
    .innerJoin(teamMembers, eq(assignments.teamMemberId, teamMembers.id))
    .where(eq(assignments.ciTicketId, ticketId));

  return {
    ...ticket,
    status: ticket.status as TicketStatus,
    components: ticketComps,
    assignments: ticketAssignments.map((a) => ({
      id: a.id,
      teamMember: { id: a.teamMemberId, name: a.teamMemberName },
      allocationPercentage: a.allocationPercentage,
    })),
  };
}

export async function listCITickets(): Promise<CITicketWithDetails[]> {
  const tickets = await db.select().from(ciTickets).orderBy(ciTickets.startDate);
  const result: CITicketWithDetails[] = [];

  for (const ticket of tickets) {
    const detail = await getTicketWithDetails(ticket.id);
    if (detail) result.push(detail);
  }

  return result;
}

export async function getCITicketById(id: string) {
  return getTicketWithDetails(id);
}

export async function createCITicket(input: CreateCITicketInput) {
  const now = new Date().toISOString();
  const inserted = await db.insert(ciTickets).values({
    title: input.title,
    description: input.description ?? null,
    startDate: input.startDate,
    endDate: input.endDate,
    status: "OPEN",
    createdAt: now,
    updatedAt: now,
  }).returning();

  const ticketId = inserted[0].id;

  await db.insert(ciTicketComponents).values(
    input.componentIds.map((cId) => ({
      ciTicketId: ticketId,
      componentId: cId,
    }))
  );

  return { data: await getTicketWithDetails(ticketId) };
}

export async function updateCITicket(id: string, input: UpdateCITicketInput) {
  const existing = await db.select().from(ciTickets).where(eq(ciTickets.id, id)).limit(1);
  if (existing.length === 0) {
    return { error: "NOT_FOUND" as const, message: "CI ticket not found" };
  }

  const { componentIds, ...ticketFields } = input;

  if (Object.keys(ticketFields).length > 0) {
    await db
      .update(ciTickets)
      .set({ ...ticketFields, updatedAt: new Date().toISOString() })
      .where(eq(ciTickets.id, id));
  }

  if (componentIds) {
    await db.delete(ciTicketComponents).where(eq(ciTicketComponents.ciTicketId, id));
    await db.insert(ciTicketComponents).values(
      componentIds.map((cId) => ({
        ciTicketId: id,
        componentId: cId,
      }))
    );
  }

  const ticket = await getTicketWithDetails(id);
  return { data: ticket };
}

export async function transitionTicketStatus(id: string, newStatus: TicketStatus) {
  const existing = await db.select().from(ciTickets).where(eq(ciTickets.id, id)).limit(1);
  if (existing.length === 0) {
    return { error: "NOT_FOUND" as const, message: "CI ticket not found" };
  }

  const currentStatus = existing[0].status as TicketStatus;
  const validTransitions = VALID_STATUS_TRANSITIONS[currentStatus];

  if (!validTransitions.includes(newStatus)) {
    return {
      error: "VALIDATION_ERROR" as const,
      message: `Invalid transition from ${currentStatus} to ${newStatus}`,
    };
  }

  await db
    .update(ciTickets)
    .set({ status: newStatus, updatedAt: new Date().toISOString() })
    .where(eq(ciTickets.id, id));

  return { data: await getTicketWithDetails(id) };
}

export async function deleteCITicket(id: string) {
  const existing = await db.select().from(ciTickets).where(eq(ciTickets.id, id)).limit(1);
  if (existing.length === 0) {
    return { error: "NOT_FOUND" as const, message: "CI ticket not found" };
  }

  // Cascade: assignments and ticket-components are deleted via foreign key cascade
  await db.delete(ciTickets).where(eq(ciTickets.id, id));
  return { data: null };
}
