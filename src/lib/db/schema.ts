import { sqliteTable, text, integer, uniqueIndex, index } from "drizzle-orm/sqlite-core";
import { sql } from "drizzle-orm";
import { randomUUID } from "crypto";

export const teamMembers = sqliteTable(
  "team_members",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => randomUUID()),
    name: text("name").notNull(),
    role: text("role").notNull(),
    email: text("email").notNull(),
    housekeepingAllocation: integer("housekeeping_allocation").notNull().default(20),
    createdAt: text("created_at")
      .notNull()
      .default(sql`(datetime('now'))`),
    updatedAt: text("updated_at")
      .notNull()
      .default(sql`(datetime('now'))`),
  },
  (table) => [uniqueIndex("team_members_email_idx").on(table.email)]
);

export const components = sqliteTable(
  "components",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => randomUUID()),
    name: text("name").notNull(),
    description: text("description"),
    createdAt: text("created_at")
      .notNull()
      .default(sql`(datetime('now'))`),
  },
  (table) => [uniqueIndex("components_name_idx").on(table.name)]
);

export const proficiencies = sqliteTable(
  "proficiencies",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => randomUUID()),
    teamMemberId: text("team_member_id")
      .notNull()
      .references(() => teamMembers.id, { onDelete: "cascade" }),
    componentId: text("component_id")
      .notNull()
      .references(() => components.id, { onDelete: "cascade" }),
    level: text("level", { enum: ["EXPERT", "INTERMEDIATE", "BEGINNER"] }).notNull(),
  },
  (table) => [
    uniqueIndex("proficiencies_member_component_idx").on(table.teamMemberId, table.componentId),
  ]
);

export const ciTickets = sqliteTable(
  "ci_tickets",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => randomUUID()),
    title: text("title").notNull(),
    description: text("description"),
    startDate: text("start_date").notNull(),
    endDate: text("end_date").notNull(),
    status: text("status", { enum: ["OPEN", "IN_PROGRESS", "COMPLETED", "CANCELLED"] })
      .notNull()
      .default("OPEN"),
    createdAt: text("created_at")
      .notNull()
      .default(sql`(datetime('now'))`),
    updatedAt: text("updated_at")
      .notNull()
      .default(sql`(datetime('now'))`),
  },
  (table) => [
    index("ci_tickets_dates_idx").on(table.startDate, table.endDate),
    index("ci_tickets_status_idx").on(table.status),
  ]
);

export const ciTicketComponents = sqliteTable(
  "ci_ticket_components",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => randomUUID()),
    ciTicketId: text("ci_ticket_id")
      .notNull()
      .references(() => ciTickets.id, { onDelete: "cascade" }),
    componentId: text("component_id")
      .notNull()
      .references(() => components.id, { onDelete: "restrict" }),
  },
  (table) => [
    uniqueIndex("ci_ticket_components_ticket_component_idx").on(
      table.ciTicketId,
      table.componentId
    ),
  ]
);

export const assignments = sqliteTable(
  "assignments",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => randomUUID()),
    teamMemberId: text("team_member_id")
      .notNull()
      .references(() => teamMembers.id, { onDelete: "restrict" }),
    ciTicketId: text("ci_ticket_id")
      .notNull()
      .references(() => ciTickets.id, { onDelete: "cascade" }),
    allocationPercentage: integer("allocation_percentage").notNull(),
    createdAt: text("created_at")
      .notNull()
      .default(sql`(datetime('now'))`),
    updatedAt: text("updated_at")
      .notNull()
      .default(sql`(datetime('now'))`),
  },
  (table) => [
    uniqueIndex("assignments_member_ticket_idx").on(table.teamMemberId, table.ciTicketId),
    index("assignments_member_idx").on(table.teamMemberId),
    index("assignments_ticket_idx").on(table.ciTicketId),
  ]
);
