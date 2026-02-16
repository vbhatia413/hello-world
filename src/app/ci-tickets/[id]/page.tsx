"use client";

import { useState, useEffect, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/components/ui/use-toast";
import { AllocationForm } from "@/components/features/allocation-form";
import { FeasibilityResults } from "@/components/features/feasibility-results";
import { Trash2 } from "lucide-react";
import type { CITicketWithDetails, TicketStatus, FeasibilityResult } from "@/types";
import { VALID_STATUS_TRANSITIONS } from "@/types";

const statusVariant: Record<TicketStatus, "default" | "secondary" | "success" | "destructive" | "muted"> = {
  OPEN: "default",
  IN_PROGRESS: "secondary",
  COMPLETED: "success",
  CANCELLED: "muted",
};

export default function CITicketDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const [ticket, setTicket] = useState<CITicketWithDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [feasibilityResult, setFeasibilityResult] = useState<FeasibilityResult | null>(null);
  const [assessingFeasibility, setAssessingFeasibility] = useState(false);

  const fetchTicket = useCallback(async () => {
    const res = await fetch(`/api/ci-tickets/${params.id}`);
    if (!res.ok) {
      toast({ title: "Ticket not found", variant: "destructive" });
      router.push("/ci-tickets");
      return;
    }
    const json = await res.json();
    setTicket(json.data);
    setLoading(false);
  }, [params.id, router, toast]);

  useEffect(() => {
    fetchTicket();
  }, [fetchTicket]);

  const handleStatusTransition = async (newStatus: TicketStatus) => {
    const res = await fetch(`/api/ci-tickets/${params.id}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus }),
    });

    if (res.ok) {
      toast({ title: `Status changed to ${newStatus.replace("_", " ")}` });
      fetchTicket();
    } else {
      const err = await res.json();
      toast({ title: "Error", description: err.error?.message, variant: "destructive" });
    }
  };

  const handleRemoveAssignment = async (assignmentId: string) => {
    const res = await fetch(`/api/assignments/${assignmentId}`, { method: "DELETE" });
    if (res.ok) {
      toast({ title: "Assignment removed" });
      fetchTicket();
    } else {
      toast({ title: "Error removing assignment", variant: "destructive" });
    }
  };

  const handleAssessFeasibility = async () => {
    if (!ticket) return;
    setAssessingFeasibility(true);
    const res = await fetch("/api/feasibility", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        componentIds: ticket.components.map((c) => c.id),
        startDate: ticket.startDate,
        endDate: ticket.endDate,
        requiredAllocation: 100,
      }),
    });

    if (res.ok) {
      const json = await res.json();
      setFeasibilityResult(json.data);
    } else {
      toast({ title: "Error running feasibility assessment", variant: "destructive" });
    }
    setAssessingFeasibility(false);
  };

  if (loading || !ticket) {
    return <div className="text-muted-foreground">Loading...</div>;
  }

  const validTransitions = VALID_STATUS_TRANSITIONS[ticket.status];

  return (
    <div className="max-w-3xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold">{ticket.title}</h2>
          <p className="text-muted-foreground mt-1">{ticket.startDate} — {ticket.endDate}</p>
        </div>
        <Badge variant={statusVariant[ticket.status]} className="text-base px-3 py-1">
          {ticket.status.replace("_", " ")}
        </Badge>
      </div>

      {ticket.description && (
        <Card className="mb-4">
          <CardHeader><CardTitle>Description</CardTitle></CardHeader>
          <CardContent><p>{ticket.description}</p></CardContent>
        </Card>
      )}

      <Card className="mb-4">
        <CardHeader><CardTitle>Impacted Components</CardTitle></CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {ticket.components.map((c) => (
              <Badge key={c.id} variant="outline">{c.name}</Badge>
            ))}
          </div>
        </CardContent>
      </Card>

      {validTransitions.length > 0 && (
        <Card className="mb-4">
          <CardHeader><CardTitle>Status Transitions</CardTitle></CardHeader>
          <CardContent>
            <div className="flex gap-2">
              {validTransitions.map((status) => (
                <Button
                  key={status}
                  variant={status === "CANCELLED" ? "destructive" : "default"}
                  onClick={() => handleStatusTransition(status)}
                >
                  Move to {status.replace("_", " ")}
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <Card className="mb-4">
        <CardHeader>
          <CardTitle>Assignments</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {ticket.assignments.length === 0 ? (
            <p className="text-sm text-muted-foreground">No assignments yet.</p>
          ) : (
            <div className="space-y-2">
              {ticket.assignments.map((a) => (
                <div key={a.id} className="flex items-center justify-between border rounded-lg p-3">
                  <span className="font-medium">{a.teamMember.name}</span>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary">{a.allocationPercentage}%</Badge>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleRemoveAssignment(a.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {(ticket.status === "OPEN" || ticket.status === "IN_PROGRESS") && (
            <AllocationForm
              ciTicketId={ticket.id}
              ticketComponentIds={ticket.components.map((c) => c.id)}
              existingMemberIds={ticket.assignments.map((a) => a.teamMember.id)}
              onAssigned={fetchTicket}
            />
          )}
        </CardContent>
      </Card>

      {/* Feasibility Assessment */}
      <Card className="mb-4">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Feasibility Assessment</CardTitle>
            <Button
              onClick={handleAssessFeasibility}
              disabled={assessingFeasibility}
              variant="outline"
            >
              {assessingFeasibility ? "Assessing..." : "Assess Feasibility"}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {feasibilityResult ? (
            <FeasibilityResults result={feasibilityResult} />
          ) : (
            <p className="text-sm text-muted-foreground">
              Run a feasibility assessment to see candidate team members ranked by proficiency match and available bandwidth.
            </p>
          )}
        </CardContent>
      </Card>

      <Button variant="outline" onClick={() => router.push("/ci-tickets")}>
        Back to Tickets
      </Button>
    </div>
  );
}
