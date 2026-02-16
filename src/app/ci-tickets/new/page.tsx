"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/use-toast";
import { X } from "lucide-react";
import type { ComponentData } from "@/types";

export default function NewCITicketPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [components, setComponents] = useState<ComponentData[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [selectedComponentIds, setSelectedComponentIds] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetch("/api/components").then((r) => r.json()).then((j) => setComponents(j.data));
  }, []);

  const toggleComponent = (id: string) => {
    setSelectedComponentIds((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]
    );
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    const res = await fetch("/api/ci-tickets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: title.trim(),
        description: description.trim() || null,
        startDate,
        endDate,
        componentIds: selectedComponentIds,
      }),
    });

    if (res.ok) {
      toast({ title: "CI ticket created" });
      router.push("/ci-tickets");
    } else {
      const err = await res.json();
      toast({ title: "Error", description: err.error?.message, variant: "destructive" });
    }
    setSubmitting(false);
  };

  return (
    <div className="max-w-2xl">
      <h2 className="text-2xl font-bold mb-6">New CI Ticket</h2>

      <Card>
        <CardHeader><CardTitle>Ticket Details</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="title">Title</Label>
            <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="CI ticket title" />
          </div>
          <div>
            <Label htmlFor="description">Description (optional)</Label>
            <textarea
              id="description"
              className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the CI ticket..."
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="startDate">Start Date</Label>
              <Input id="startDate" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
            </div>
            <div>
              <Label htmlFor="endDate">End Date</Label>
              <Input id="endDate" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="mt-4">
        <CardHeader><CardTitle>Impacted Components</CardTitle></CardHeader>
        <CardContent>
          {components.length === 0 ? (
            <p className="text-sm text-muted-foreground">No components available. Create components first.</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {components.map((c) => {
                const selected = selectedComponentIds.includes(c.id);
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => toggleComponent(c.id)}
                    className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-sm transition-colors ${
                      selected
                        ? "bg-primary text-primary-foreground border-primary"
                        : "bg-background text-foreground border-input hover:bg-accent"
                    }`}
                  >
                    {c.name}
                    {selected && <X className="h-3 w-3" />}
                  </button>
                );
              })}
            </div>
          )}
          {selectedComponentIds.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1">
              <span className="text-sm text-muted-foreground mr-1">Selected:</span>
              {selectedComponentIds.map((id) => {
                const comp = components.find((c) => c.id === id);
                return comp ? <Badge key={id} variant="secondary">{comp.name}</Badge> : null;
              })}
            </div>
          )}
        </CardContent>
      </Card>

      <div className="flex gap-3 mt-6">
        <Button variant="outline" onClick={() => router.push("/ci-tickets")}>Cancel</Button>
        <Button
          onClick={handleSubmit}
          disabled={submitting || !title.trim() || !startDate || !endDate || selectedComponentIds.length === 0}
        >
          {submitting ? "Creating..." : "Create Ticket"}
        </Button>
      </div>
    </div>
  );
}
