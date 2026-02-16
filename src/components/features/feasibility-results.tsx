"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { FeasibilityResult } from "@/types";

export function FeasibilityResults({ result }: { result: FeasibilityResult }) {
  return (
    <div className="space-y-4">
      {/* Summary */}
      <Card>
        <CardHeader><CardTitle>Assessment Summary</CardTitle></CardHeader>
        <CardContent>
          <div className="flex gap-4">
            <div className="text-center">
              <p className="text-2xl font-bold">{result.summary.totalCandidates}</p>
              <p className="text-xs text-muted-foreground">Candidates</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-green-600">{result.summary.fullMatchCandidates}</p>
              <p className="text-xs text-muted-foreground">Full Match</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-yellow-600">{result.summary.partialMatchCandidates}</p>
              <p className="text-xs text-muted-foreground">Partial Match</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Earliest Start Date */}
      {result.earliestStartDate && (
        <div className="rounded-md bg-blue-50 border border-blue-200 p-4">
          <p className="text-sm text-blue-800">
            <span className="font-medium">Earliest available start date:</span>{" "}
            {result.earliestStartDate}
          </p>
        </div>
      )}

      {/* Skill Gaps */}
      {result.skillGaps.length > 0 && (
        <div className="rounded-md bg-yellow-50 border border-yellow-200 p-4">
          <p className="text-sm font-medium text-yellow-800 mb-2">Skill Gaps Detected</p>
          <div className="flex flex-wrap gap-2">
            {result.skillGaps.map((gap) => (
              <Badge key={gap.component.id} variant="warning">
                {gap.component.name}: {gap.closestMatch ? `Closest: ${gap.closestMatch.teamMember.name} (${gap.closestMatch.level})` : "No one proficient"}
              </Badge>
            ))}
          </div>
        </div>
      )}

      {/* Candidates */}
      {result.candidates.length === 0 ? (
        <p className="text-sm text-muted-foreground">No matching candidates found.</p>
      ) : (
        <div className="space-y-3">
          {result.candidates.map((candidate) => (
            <Card key={candidate.teamMember.id} className={candidate.canTakeFullAllocation ? "" : "opacity-70"}>
              <CardContent className="py-4">
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <p className="font-medium">{candidate.teamMember.name}</p>
                    <p className="text-xs text-muted-foreground">{candidate.teamMember.role}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={candidate.proficiencyMatchScore >= 66.7 ? "success" : candidate.proficiencyMatchScore >= 33.3 ? "warning" : "muted"}>
                      Match: {candidate.proficiencyMatchScore}%
                    </Badge>
                    <Badge variant={candidate.canTakeFullAllocation ? "success" : "destructive"}>
                      {candidate.availableBandwidth}% available
                    </Badge>
                  </div>
                </div>
                {candidate.currentAllocations.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-1">
                    {candidate.currentAllocations.map((a) => (
                      <Badge key={a.ciTicket.id} variant="outline" className="text-xs">
                        {a.ciTicket.title}: {a.allocationPercentage}%
                      </Badge>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
