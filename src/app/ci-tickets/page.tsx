"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { useToast } from "@/components/ui/use-toast";
import { Plus, Trash2 } from "lucide-react";
import type { CITicketWithDetails, TicketStatus } from "@/types";

const statusVariant: Record<TicketStatus, "default" | "secondary" | "success" | "destructive" | "muted"> = {
  OPEN: "default",
  IN_PROGRESS: "secondary",
  COMPLETED: "success",
  CANCELLED: "muted",
};

export default function CITicketsPage() {
  const [tickets, setTickets] = useState<CITicketWithDetails[]>([]);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const { toast } = useToast();

  const fetchTickets = useCallback(async () => {
    const res = await fetch("/api/ci-tickets");
    const json = await res.json();
    setTickets(json.data);
  }, []);

  useEffect(() => {
    fetchTickets();
  }, [fetchTickets]);

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/ci-tickets/${id}`, { method: "DELETE" });
    if (res.ok) {
      toast({ title: "CI ticket deleted" });
      setDeleteConfirmId(null);
      fetchTickets();
    } else {
      const err = await res.json();
      toast({ title: "Error", description: err.error?.message, variant: "destructive" });
      setDeleteConfirmId(null);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold">CI Tickets</h2>
        <Link href="/ci-tickets/new">
          <Button><Plus className="h-4 w-4 mr-2" />New CI Ticket</Button>
        </Link>
      </div>

      {tickets.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          No CI tickets yet. Create your first ticket to get started.
        </div>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Date Range</TableHead>
              <TableHead>Components</TableHead>
              <TableHead>Assigned</TableHead>
              <TableHead className="w-[100px]">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {tickets.map((t) => (
              <TableRow key={t.id}>
                <TableCell>
                  <Link href={`/ci-tickets/${t.id}`} className="font-medium hover:underline">
                    {t.title}
                  </Link>
                </TableCell>
                <TableCell>
                  <Badge variant={statusVariant[t.status]}>{t.status.replace("_", " ")}</Badge>
                </TableCell>
                <TableCell className="text-sm">{t.startDate} — {t.endDate}</TableCell>
                <TableCell>
                  <div className="flex flex-wrap gap-1">
                    {t.components.map((c) => (
                      <Badge key={c.id} variant="outline">{c.name}</Badge>
                    ))}
                  </div>
                </TableCell>
                <TableCell>{t.assignments.length}</TableCell>
                <TableCell>
                  <div className="flex gap-2">
                    {deleteConfirmId === t.id ? (
                      <Button variant="destructive" size="sm" onClick={() => handleDelete(t.id)}>
                        Confirm
                      </Button>
                    ) : (
                      <Button variant="ghost" size="icon" onClick={() => setDeleteConfirmId(t.id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );
}
