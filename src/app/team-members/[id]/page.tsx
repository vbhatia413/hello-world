"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/components/ui/use-toast";
import { Plus, X } from "lucide-react";
import type { ComponentData, ProficiencyLevel, TeamMemberWithProficiencies } from "@/types";

interface ProficiencyEntry {
  componentId: string;
  level: ProficiencyLevel;
}

export default function EditTeamMemberPage() {
  const router = useRouter();
  const params = useParams();
  const { toast } = useToast();
  const [components, setComponents] = useState<ComponentData[]>([]);
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [email, setEmail] = useState("");
  const [housekeeping, setHousekeeping] = useState(20);
  const [profEntries, setProfEntries] = useState<ProficiencyEntry[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch(`/api/team-members/${params.id}`).then((r) => r.json()),
      fetch("/api/components").then((r) => r.json()),
    ]).then(([memberJson, componentsJson]) => {
      const member: TeamMemberWithProficiencies = memberJson.data;
      setName(member.name);
      setRole(member.role);
      setEmail(member.email);
      setHousekeeping(member.housekeepingAllocation);
      setProfEntries(
        member.proficiencies.map((p) => ({ componentId: p.component.id, level: p.level }))
      );
      setComponents(componentsJson.data);
      setLoading(false);
    });
  }, [params.id]);

  const addProficiency = () => {
    setProfEntries([...profEntries, { componentId: "", level: "INTERMEDIATE" }]);
  };

  const removeProficiency = (idx: number) => {
    setProfEntries(profEntries.filter((_, i) => i !== idx));
  };

  const updateProficiency = (idx: number, field: keyof ProficiencyEntry, value: string) => {
    const updated = [...profEntries];
    updated[idx] = { ...updated[idx], [field]: value };
    setProfEntries(updated);
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    const validProfs = profEntries.filter((p) => p.componentId);
    const res = await fetch(`/api/team-members/${params.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: name.trim(),
        role: role.trim(),
        email: email.trim(),
        housekeepingAllocation: housekeeping,
        proficiencies: validProfs,
      }),
    });

    if (res.ok) {
      toast({ title: "Team member updated" });
      router.push("/team-members");
    } else {
      const err = await res.json();
      toast({ title: "Error", description: err.error?.message, variant: "destructive" });
    }
    setSubmitting(false);
  };

  if (loading) {
    return <div className="text-muted-foreground">Loading...</div>;
  }

  return (
    <div className="max-w-2xl">
      <h2 className="text-2xl font-bold mb-6">Edit Team Member</h2>

      <Card>
        <CardHeader><CardTitle>Member Details</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="name">Name</Label>
            <Input id="name" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="role">Role</Label>
            <Input id="role" value={role} onChange={(e) => setRole(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="housekeeping">Housekeeping Allocation (%)</Label>
            <div className="flex items-center gap-3">
              <Input
                id="housekeeping"
                type="range"
                min={0}
                max={100}
                value={housekeeping}
                onChange={(e) => setHousekeeping(Number(e.target.value))}
                className="flex-1"
              />
              <span className="text-sm font-medium w-12 text-right">{housekeeping}%</span>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="mt-4">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Component Proficiencies</CardTitle>
            <Button variant="outline" size="sm" onClick={addProficiency}>
              <Plus className="h-4 w-4 mr-1" />Add
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {profEntries.length === 0 && (
            <p className="text-sm text-muted-foreground">No proficiencies added.</p>
          )}
          {profEntries.map((entry, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <Select value={entry.componentId} onValueChange={(v) => updateProficiency(idx, "componentId", v)}>
                <SelectTrigger className="flex-1"><SelectValue placeholder="Select component" /></SelectTrigger>
                <SelectContent>
                  {components
                    .filter((c) => c.id === entry.componentId || !profEntries.some((p) => p.componentId === c.id))
                    .map((c) => (
                      <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                    ))}
                </SelectContent>
              </Select>
              <Select value={entry.level} onValueChange={(v) => updateProficiency(idx, "level", v)}>
                <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="EXPERT">Expert</SelectItem>
                  <SelectItem value="INTERMEDIATE">Intermediate</SelectItem>
                  <SelectItem value="BEGINNER">Beginner</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="ghost" size="icon" onClick={() => removeProficiency(idx)}>
                <X className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </CardContent>
      </Card>

      <div className="flex gap-3 mt-6">
        <Button variant="outline" onClick={() => router.push("/team-members")}>Cancel</Button>
        <Button onClick={handleSubmit} disabled={submitting || !name.trim() || !role.trim() || !email.trim()}>
          {submitting ? "Saving..." : "Save Changes"}
        </Button>
      </div>
    </div>
  );
}
