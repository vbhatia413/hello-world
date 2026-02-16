"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { ProficiencyBadge } from "@/components/features/proficiency-badge";
import { useToast } from "@/components/ui/use-toast";
import { Plus, Pencil, Trash2 } from "lucide-react";
import type { TeamMemberWithProficiencies } from "@/types";

export default function TeamMembersPage() {
  const [members, setMembers] = useState<TeamMemberWithProficiencies[]>([]);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const { toast } = useToast();

  const fetchMembers = useCallback(async () => {
    const res = await fetch("/api/team-members");
    const json = await res.json();
    setMembers(json.data);
  }, []);

  useEffect(() => {
    fetchMembers();
  }, [fetchMembers]);

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/team-members/${id}`, { method: "DELETE" });
    if (res.ok) {
      toast({ title: "Team member deleted" });
      setDeleteConfirmId(null);
      fetchMembers();
    } else {
      const err = await res.json();
      toast({ title: "Error", description: err.error?.message, variant: "destructive" });
      setDeleteConfirmId(null);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold">Team Members</h2>
        <Link href="/team-members/new">
          <Button><Plus className="h-4 w-4 mr-2" />Add Team Member</Button>
        </Link>
      </div>

      {members.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          No team members yet. Add your first team member to get started.
        </div>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Housekeeping %</TableHead>
              <TableHead>Proficiencies</TableHead>
              <TableHead className="w-[100px]">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {members.map((m) => (
              <TableRow key={m.id}>
                <TableCell className="font-medium">{m.name}</TableCell>
                <TableCell>{m.role}</TableCell>
                <TableCell>{m.email}</TableCell>
                <TableCell>{m.housekeepingAllocation}%</TableCell>
                <TableCell>
                  <div className="flex flex-wrap gap-1">
                    {m.proficiencies.map((p) => (
                      <span key={p.id} className="flex items-center gap-1">
                        <span className="text-xs text-muted-foreground">{p.component.name}</span>
                        <ProficiencyBadge level={p.level} />
                      </span>
                    ))}
                    {m.proficiencies.length === 0 && <span className="text-muted-foreground text-xs">None</span>}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex gap-2">
                    <Link href={`/team-members/${m.id}`}>
                      <Button variant="ghost" size="icon"><Pencil className="h-4 w-4" /></Button>
                    </Link>
                    {deleteConfirmId === m.id ? (
                      <Button variant="destructive" size="sm" onClick={() => handleDelete(m.id)}>
                        Confirm
                      </Button>
                    ) : (
                      <Button variant="ghost" size="icon" onClick={() => setDeleteConfirmId(m.id)}>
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
