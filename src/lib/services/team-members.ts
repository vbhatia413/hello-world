import { db } from "@/lib/db";
import { teamMembers, proficiencies, components, assignments } from "@/lib/db/schema";
import { eq, sql } from "drizzle-orm";
import type { CreateTeamMemberInput, UpdateTeamMemberInput } from "@/lib/validators/team-member";
import type { TeamMemberWithProficiencies, ProficiencyLevel } from "@/types";

async function getMemberWithProficiencies(memberId: string): Promise<TeamMemberWithProficiencies | null> {
  const memberRows = await db
    .select()
    .from(teamMembers)
    .where(eq(teamMembers.id, memberId))
    .limit(1);

  if (memberRows.length === 0) return null;

  const member = memberRows[0];
  const profs = await db
    .select({
      id: proficiencies.id,
      componentId: proficiencies.componentId,
      componentName: components.name,
      level: proficiencies.level,
    })
    .from(proficiencies)
    .innerJoin(components, eq(proficiencies.componentId, components.id))
    .where(eq(proficiencies.teamMemberId, memberId));

  return {
    ...member,
    proficiencies: profs.map((p) => ({
      id: p.id,
      component: { id: p.componentId, name: p.componentName },
      level: p.level as ProficiencyLevel,
    })),
  };
}

export async function listTeamMembers(): Promise<TeamMemberWithProficiencies[]> {
  const members = await db.select().from(teamMembers).orderBy(teamMembers.name);
  const result: TeamMemberWithProficiencies[] = [];

  for (const member of members) {
    const profs = await db
      .select({
        id: proficiencies.id,
        componentId: proficiencies.componentId,
        componentName: components.name,
        level: proficiencies.level,
      })
      .from(proficiencies)
      .innerJoin(components, eq(proficiencies.componentId, components.id))
      .where(eq(proficiencies.teamMemberId, member.id));

    result.push({
      ...member,
      proficiencies: profs.map((p) => ({
        id: p.id,
        component: { id: p.componentId, name: p.componentName },
        level: p.level as ProficiencyLevel,
      })),
    });
  }

  return result;
}

export async function getTeamMemberById(id: string) {
  return getMemberWithProficiencies(id);
}

export async function createTeamMember(input: CreateTeamMemberInput) {
  // Check email uniqueness
  const existing = await db
    .select()
    .from(teamMembers)
    .where(sql`LOWER(${teamMembers.email}) = LOWER(${input.email})`)
    .limit(1);

  if (existing.length > 0) {
    return { error: "CONFLICT" as const, message: "A team member with this email already exists" };
  }

  const now = new Date().toISOString();
  const inserted = await db.insert(teamMembers).values({
    name: input.name,
    role: input.role,
    email: input.email,
    housekeepingAllocation: input.housekeepingAllocation,
    createdAt: now,
    updatedAt: now,
  }).returning();

  const memberId = inserted[0].id;

  // Insert proficiencies
  if (input.proficiencies && input.proficiencies.length > 0) {
    await db.insert(proficiencies).values(
      input.proficiencies.map((p) => ({
        teamMemberId: memberId,
        componentId: p.componentId,
        level: p.level,
      }))
    );
  }

  const member = await getMemberWithProficiencies(memberId);
  return { data: member };
}

export async function updateTeamMember(id: string, input: UpdateTeamMemberInput) {
  const existing = await db.select().from(teamMembers).where(eq(teamMembers.id, id)).limit(1);
  if (existing.length === 0) {
    return { error: "NOT_FOUND" as const, message: "Team member not found" };
  }

  if (input.email) {
    const duplicate = await db
      .select()
      .from(teamMembers)
      .where(sql`LOWER(${teamMembers.email}) = LOWER(${input.email}) AND ${teamMembers.id} != ${id}`)
      .limit(1);

    if (duplicate.length > 0) {
      return { error: "CONFLICT" as const, message: "A team member with this email already exists" };
    }
  }

  // Update basic fields
  const { proficiencies: profsInput, ...memberFields } = input;
  if (Object.keys(memberFields).length > 0) {
    await db
      .update(teamMembers)
      .set({ ...memberFields, updatedAt: new Date().toISOString() })
      .where(eq(teamMembers.id, id));
  }

  // Update proficiencies if provided: replace all
  if (profsInput !== undefined) {
    await db.delete(proficiencies).where(eq(proficiencies.teamMemberId, id));
    if (profsInput.length > 0) {
      await db.insert(proficiencies).values(
        profsInput.map((p) => ({
          teamMemberId: id,
          componentId: p.componentId,
          level: p.level,
        }))
      );
    }
  }

  const member = await getMemberWithProficiencies(id);
  return { data: member };
}

export async function deleteTeamMember(id: string) {
  const existing = await db.select().from(teamMembers).where(eq(teamMembers.id, id)).limit(1);
  if (existing.length === 0) {
    return { error: "NOT_FOUND" as const, message: "Team member not found" };
  }

  // Check for active assignments
  const activeAssignments = await db
    .select({ id: assignments.id })
    .from(assignments)
    .where(eq(assignments.teamMemberId, id))
    .limit(1);

  if (activeAssignments.length > 0) {
    return {
      error: "CONFLICT" as const,
      message: "Cannot delete team member with active assignments",
    };
  }

  await db.delete(teamMembers).where(eq(teamMembers.id, id));
  return { data: null };
}
