import { NextRequest } from "next/server";
import { apiSuccess, apiError } from "@/lib/utils/api-response";
import { db } from "@/lib/db";
import { teamMembers } from "@/lib/db/schema";
import { computeAvailableBandwidth } from "@/lib/services/bandwidth";
import type { BandwidthBreakdown } from "@/types";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const startDate = searchParams.get("startDate");
  const endDate = searchParams.get("endDate");

  if (!startDate || !endDate) {
    return apiError("VALIDATION_ERROR", "startDate and endDate are required");
  }

  const members = await db.select().from(teamMembers).orderBy(teamMembers.name);
  const data: BandwidthBreakdown[] = [];

  for (const member of members) {
    const bw = await computeAvailableBandwidth(member.id, startDate, endDate);
    data.push({
      teamMember: { id: member.id, name: member.name, role: member.role },
      housekeepingAllocation: bw.housekeepingAllocation,
      ticketAllocations: bw.ticketAllocations.map((ta) => ({
        ciTicket: { id: ta.ciTicketId, title: ta.ciTicketTitle },
        allocationPercentage: ta.allocationPercentage,
        startDate: ta.startDate,
        endDate: ta.endDate,
      })),
      totalAllocated: bw.totalAllocated,
      availableBandwidth: bw.availableBandwidth,
      isOverAllocated: bw.isOverAllocated,
    });
  }

  return apiSuccess(data);
}
