import { db } from "@/lib/db";
import { components, proficiencies, ciTicketComponents } from "@/lib/db/schema";
import { eq, sql } from "drizzle-orm";
import type { CreateComponentInput, UpdateComponentInput } from "@/lib/validators/component";

export async function listComponents() {
  return db.select().from(components).orderBy(components.name);
}

export async function getComponentById(id: string) {
  const results = await db.select().from(components).where(eq(components.id, id)).limit(1);
  return results[0] ?? null;
}

export async function createComponent(input: CreateComponentInput) {
  // Check for duplicate name (case-insensitive)
  const existing = await db
    .select()
    .from(components)
    .where(sql`LOWER(${components.name}) = LOWER(${input.name})`)
    .limit(1);

  if (existing.length > 0) {
    return { error: "CONFLICT" as const, message: "A component with this name already exists" };
  }

  const result = await db.insert(components).values({
    name: input.name,
    description: input.description ?? null,
  }).returning();

  return { data: result[0] };
}

export async function updateComponent(id: string, input: UpdateComponentInput) {
  const existing = await getComponentById(id);
  if (!existing) {
    return { error: "NOT_FOUND" as const, message: "Component not found" };
  }

  if (input.name) {
    const duplicate = await db
      .select()
      .from(components)
      .where(sql`LOWER(${components.name}) = LOWER(${input.name}) AND ${components.id} != ${id}`)
      .limit(1);

    if (duplicate.length > 0) {
      return { error: "CONFLICT" as const, message: "A component with this name already exists" };
    }
  }

  const result = await db
    .update(components)
    .set({ ...input, description: input.description ?? existing.description })
    .where(eq(components.id, id))
    .returning();

  return { data: result[0] };
}

export async function deleteComponent(id: string) {
  const existing = await getComponentById(id);
  if (!existing) {
    return { error: "NOT_FOUND" as const, message: "Component not found" };
  }

  // Check referential integrity
  const profRefs = await db
    .select({ id: proficiencies.id })
    .from(proficiencies)
    .where(eq(proficiencies.componentId, id))
    .limit(1);

  const ticketRefs = await db
    .select({ id: ciTicketComponents.id })
    .from(ciTicketComponents)
    .where(eq(ciTicketComponents.componentId, id))
    .limit(1);

  if (profRefs.length > 0 || ticketRefs.length > 0) {
    return {
      error: "CONFLICT" as const,
      message: "Component is referenced by proficiencies or tickets",
    };
  }

  await db.delete(components).where(eq(components.id, id));
  return { data: null };
}
