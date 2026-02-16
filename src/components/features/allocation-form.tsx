"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import type { TeamMemberWithProficiencies, ApiWarning } from "@/types";

interface AllocationFormProps {
  ciTicketId: string;
  ticketComponentIds: string[];
  existingMemberIds: string[];
  onAssigned: () => void;
}

export function AllocationForm({ ciTicketId, ticketComponentIds, existingMemberIds, onAssigned }: AllocationFormProps) {
  const [members, setMembers] = useState<TeamMemberWithProficiencies[]>([]);
  const [selectedMemberId, setSelectedMemberId] = useState("");
  const [allocation, setAllocation] = useState(30);
  const [submitting, setSubmitting] = useState(false);
  const [warnings, setWarnings] = useState<ApiWarning[]>([]);
  const [matchScore, setMatchScore] = useState<number | null>(null);

  useEffect(() => {
    fetch("/api/team-members")
      .then((r) => r.json())
      .then((j) => setMembers(j.data));
  }, []);

  const availableMembers = members.filter((m) => !existingMemberIds.includes(m.id));

  useEffect(() => {
    if (!selectedMemberId) {
      setMatchScore(null);
      return;
    }
    const member = members.find((m) => m.id === selectedMemberId);
    if (!member) return;

    // Compute match score client-side from proficiencies
    const memberProfMap = new Map(
      member.proficiencies.map((p) => [p.component.id, p.level])
    );
    const weights = { EXPERT: 3, INTERMEDIATE: 2, BEGINNER: 1 };
    let totalWeight = 0;
    for (const compId of ticketComponentIds) {
      const level = memberProfMap.get(compId);
      if (level) totalWeight += weights[level];
    }
    const maxWeight = ticketComponentIds.length * 3;
    setMatchScore(maxWeight > 0 ? Math.round((totalWeight / maxWeight) * 1000) / 10 : 0);
  }, [selectedMemberId, members, ticketComponentIds]);

  const handleSubmit = async () => {
    setSubmitting(true);
    setWarnings([]);
    const res = await fetch("/api/assignments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        teamMemberId: selectedMemberId,
        ciTicketId,
        allocationPercentage: allocation,
      }),
    });

    const json = await res.json();
    if (res.ok) {
      if (json.warnings?.length > 0) {
        setWarnings(json.warnings);
      }
      setSelectedMemberId("");
      setAllocation(30);
      onAssigned();
    }
    setSubmitting(false);
  };

  return (
    <div className="space-y-3 border rounded-lg p-4">
      <h4 className="font-medium text-sm">Assign Team Member</h4>

      <div>
        <Label>Team Member</Label>
        <Select value={selectedMemberId} onValueChange={setSelectedMemberId}>
          <SelectTrigger><SelectValue placeholder="Select a team member" /></SelectTrigger>
          <SelectContent>
            {availableMembers.map((m) => (
              <SelectItem key={m.id} value={m.id}>{m.name} — {m.role}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        {matchScore !== null && (
          <p className="text-sm mt-1">
            Proficiency Match: <Badge variant={matchScore >= 66.7 ? "success" : matchScore >= 33.3 ? "warning" : "muted"}>
              {matchScore}%
            </Badge>
          </p>
        )}
      </div>

      <div>
        <Label>Allocation (%)</Label>
        <div className="flex items-center gap-3">
          <Input
            type="range"
            min={1}
            max={100}
            value={allocation}
            onChange={(e) => setAllocation(Number(e.target.value))}
            className="flex-1"
          />
          <span className="text-sm font-medium w-12 text-right">{allocation}%</span>
        </div>
      </div>

      {warnings.length > 0 && (
        <div className="rounded-md bg-yellow-50 border border-yellow-200 p-3">
          {warnings.map((w, i) => (
            <p key={i} className="text-sm text-yellow-800">{w.message}</p>
          ))}
        </div>
      )}

      <Button
        onClick={handleSubmit}
        disabled={!selectedMemberId || submitting}
        size="sm"
      >
        {submitting ? "Assigning..." : "Assign"}
      </Button>
    </div>
  );
}
