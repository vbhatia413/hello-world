import { db } from "@/lib/db";
import { proficiencies, ciTicketComponents } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { PROFICIENCY_WEIGHTS, type ProficiencyLevel } from "@/types";

/**
 * Compute proficiency match score for a team member against a CI ticket.
 * Score = SUM(proficiency_weight) / (ticket_component_count * 3) * 100
 */
export async function computeProficiencyMatchScore(
  teamMemberId: string,
  ciTicketId: string
): Promise<number> {
  const ticketComps = await db
    .select({ componentId: ciTicketComponents.componentId })
    .from(ciTicketComponents)
    .where(eq(ciTicketComponents.ciTicketId, ciTicketId));

  if (ticketComps.length === 0) return 0;

  const memberProfs = await db
    .select({ componentId: proficiencies.componentId, level: proficiencies.level })
    .from(proficiencies)
    .where(eq(proficiencies.teamMemberId, teamMemberId));

  const profMap = new Map(
    memberProfs.map((p) => [p.componentId, p.level as ProficiencyLevel])
  );

  let totalWeight = 0;
  for (const tc of ticketComps) {
    const level = profMap.get(tc.componentId);
    if (level) {
      totalWeight += PROFICIENCY_WEIGHTS[level];
    }
  }

  const maxWeight = ticketComps.length * 3; // 3 = EXPERT weight
  return Math.round((totalWeight / maxWeight) * 1000) / 10; // one decimal
}

/**
 * Get proficiency match scores for a member given a set of component IDs.
 */
export async function computeProficiencyMatchScoreFromComponents(
  teamMemberId: string,
  componentIds: string[]
): Promise<number> {
  if (componentIds.length === 0) return 0;

  const memberProfs = await db
    .select({ componentId: proficiencies.componentId, level: proficiencies.level })
    .from(proficiencies)
    .where(eq(proficiencies.teamMemberId, teamMemberId));

  const profMap = new Map(
    memberProfs.map((p) => [p.componentId, p.level as ProficiencyLevel])
  );

  let totalWeight = 0;
  for (const compId of componentIds) {
    const level = profMap.get(compId);
    if (level) {
      totalWeight += PROFICIENCY_WEIGHTS[level];
    }
  }

  const maxWeight = componentIds.length * 3;
  return Math.round((totalWeight / maxWeight) * 1000) / 10;
}
