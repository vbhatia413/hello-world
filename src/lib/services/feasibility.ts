import { db } from "@/lib/db";
import { teamMembers, proficiencies, components } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { computeProficiencyMatchScoreFromComponents } from "./proficiency";
import { computeAvailableBandwidth } from "./bandwidth";
import type { FeasibilityRequest } from "@/lib/validators/feasibility";
import type { FeasibilityResult, FeasibilityCandidate } from "@/types";
import { addDays, format, parseISO, differenceInDays } from "date-fns";

export async function assessFeasibility(input: FeasibilityRequest): Promise<FeasibilityResult> {
  const allMembers = await db.select().from(teamMembers);
  const candidates: FeasibilityCandidate[] = [];

  for (const member of allMembers) {
    const matchScore = await computeProficiencyMatchScoreFromComponents(
      member.id,
      input.componentIds
    );

    const bandwidth = await computeAvailableBandwidth(
      member.id,
      input.startDate,
      input.endDate
    );

    candidates.push({
      teamMember: { id: member.id, name: member.name, role: member.role },
      proficiencyMatchScore: matchScore,
      availableBandwidth: bandwidth.availableBandwidth,
      currentAllocations: bandwidth.ticketAllocations.map((ta) => ({
        ciTicket: { id: ta.ciTicketId, title: ta.ciTicketTitle },
        allocationPercentage: ta.allocationPercentage,
      })),
      canTakeFullAllocation: bandwidth.availableBandwidth >= input.requiredAllocation,
    });
  }

  // Sort by proficiency match (desc), then by available bandwidth (desc)
  candidates.sort((a, b) => {
    if (b.proficiencyMatchScore !== a.proficiencyMatchScore) {
      return b.proficiencyMatchScore - a.proficiencyMatchScore;
    }
    return b.availableBandwidth - a.availableBandwidth;
  });

  // Identify skill gaps
  const allProfs = await db
    .select({
      teamMemberId: proficiencies.teamMemberId,
      componentId: proficiencies.componentId,
      level: proficiencies.level,
      memberName: teamMembers.name,
    })
    .from(proficiencies)
    .innerJoin(teamMembers, eq(proficiencies.teamMemberId, teamMembers.id));

  const componentNames = await db
    .select({ id: components.id, name: components.name })
    .from(components);
  const compNameMap = new Map(componentNames.map((c) => [c.id, c.name]));

  const skillGaps = [];
  for (const compId of input.componentIds) {
    const membersWithProf = allProfs.filter((p) => p.componentId === compId);
    if (membersWithProf.length === 0) {
      skillGaps.push({
        component: { id: compId, name: compNameMap.get(compId) || "Unknown" },
        closestMatch: null,
      });
    }
  }

  // Compute earliest start date if no candidate can take full allocation
  let earliestStartDate: string | null = null;
  const canTake = candidates.some((c) => c.canTakeFullAllocation && c.proficiencyMatchScore > 0);

  if (!canTake) {
    // Find the earliest date when any member has enough bandwidth
    // Look ahead up to 90 days from the requested start date
    const lookAheadDays = 90;
    const requestedStart = parseISO(input.startDate);
    const duration = differenceInDays(parseISO(input.endDate), requestedStart);

    for (let dayOffset = 1; dayOffset <= lookAheadDays; dayOffset++) {
      const candidateStart = addDays(requestedStart, dayOffset);
      const candidateEnd = addDays(candidateStart, duration);
      const startStr = format(candidateStart, "yyyy-MM-dd");
      const endStr = format(candidateEnd, "yyyy-MM-dd");

      for (const member of allMembers) {
        const score = await computeProficiencyMatchScoreFromComponents(member.id, input.componentIds);
        if (score === 0) continue;

        const bw = await computeAvailableBandwidth(member.id, startStr, endStr);
        if (bw.availableBandwidth >= input.requiredAllocation) {
          earliestStartDate = startStr;
          break;
        }
      }
      if (earliestStartDate) break;
    }
  }

  const fullMatchCandidates = candidates.filter(
    (c) => c.proficiencyMatchScore === 100 && c.canTakeFullAllocation
  ).length;
  const partialMatchCandidates = candidates.filter(
    (c) => c.proficiencyMatchScore > 0 && c.proficiencyMatchScore < 100 && c.canTakeFullAllocation
  ).length;

  return {
    candidates: candidates.filter((c) => c.proficiencyMatchScore > 0),
    earliestStartDate,
    skillGaps,
    summary: {
      totalCandidates: candidates.filter((c) => c.proficiencyMatchScore > 0).length,
      fullMatchCandidates,
      partialMatchCandidates,
      hasSkillGaps: skillGaps.length > 0,
    },
  };
}
