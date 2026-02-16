"use client";

import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter,
  DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import { useToast } from "@/components/ui/use-toast";
import { Plus, Pencil, Trash2 } from "lucide-react";
import type { ComponentData } from "@/types";

export default function ComponentsManagePage() {
  const [components, setComponents] = useState<ComponentData[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingComponent, setEditingComponent] = useState<ComponentData | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const { toast } = useToast();

  const fetchComponents = useCallback(async () => {
    const res = await fetch("/api/components");
    const json = await res.json();
    setComponents(json.data);
  }, []);

  useEffect(() => {
    fetchComponents();
  }, [fetchComponents]);

  const handleSubmit = async () => {
    const method = editingComponent ? "PUT" : "POST";
    const url = editingComponent ? `/api/components/${editingComponent.id}` : "/api/components";
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: name.trim(), description: description.trim() || null }),
    });

    if (res.ok) {
      toast({ title: editingComponent ? "Component updated" : "Component created", variant: "default" });
      resetForm();
      fetchComponents();
    } else {
      const err = await res.json();
      toast({ title: "Error", description: err.error?.message || "Something went wrong", variant: "destructive" });
    }
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/components/${id}`, { method: "DELETE" });
    if (res.ok) {
      toast({ title: "Component deleted" });
      setDeleteConfirmId(null);
      fetchComponents();
    } else {
      const err = await res.json();
      toast({ title: "Error", description: err.error?.message || "Cannot delete", variant: "destructive" });
      setDeleteConfirmId(null);
    }
  };

  const openEdit = (component: ComponentData) => {
    setEditingComponent(component);
    setName(component.name);
    setDescription(component.description || "");
    setIsDialogOpen(true);
  };

  const resetForm = () => {
    setEditingComponent(null);
    setName("");
    setDescription("");
    setIsDialogOpen(false);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold">Components</h2>
        <Dialog open={isDialogOpen} onOpenChange={(open) => { if (!open) resetForm(); else setIsDialogOpen(true); }}>
          <DialogTrigger asChild>
            <Button><Plus className="h-4 w-4 mr-2" />Add Component</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingComponent ? "Edit Component" : "Add Component"}</DialogTitle>
              <DialogDescription>
                {editingComponent ? "Update the component details." : "Create a new component."}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="name">Name</Label>
                <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Component name" />
              </div>
              <div>
                <Label htmlFor="description">Description (optional)</Label>
                <Input id="description" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Description" />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={resetForm}>Cancel</Button>
              <Button onClick={handleSubmit} disabled={!name.trim()}>
                {editingComponent ? "Update" : "Create"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {components.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          No components yet. Add your first component to get started.
        </div>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Description</TableHead>
              <TableHead>Created</TableHead>
              <TableHead className="w-[100px]">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {components.map((c) => (
              <TableRow key={c.id}>
                <TableCell className="font-medium">{c.name}</TableCell>
                <TableCell className="text-muted-foreground">{c.description || "—"}</TableCell>
                <TableCell>{new Date(c.createdAt).toLocaleDateString()}</TableCell>
                <TableCell>
                  <div className="flex gap-2">
                    <Button variant="ghost" size="icon" onClick={() => openEdit(c)}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    {deleteConfirmId === c.id ? (
                      <Button variant="destructive" size="sm" onClick={() => handleDelete(c.id)}>
                        Confirm
                      </Button>
                    ) : (
                      <Button variant="ghost" size="icon" onClick={() => setDeleteConfirmId(c.id)}>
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
