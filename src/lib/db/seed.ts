import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import * as schema from "./schema";
import { randomUUID } from "crypto";

const sqlite = new Database(process.env.DATABASE_URL?.replace("file:", "") || "./dev.db");
sqlite.pragma("journal_mode = WAL");
sqlite.pragma("foreign_keys = ON");
const db = drizzle(sqlite, { schema });

async function seed() {
  console.log("Seeding database...");

  // Components
  const componentIds = {
    frontend: randomUUID(),
    backend: randomUUID(),
    database: randomUUID(),
    auth: randomUUID(),
    payments: randomUUID(),
    mobile: randomUUID(),
    devops: randomUUID(),
    analytics: randomUUID(),
  };

  const now = new Date().toISOString();

  await db.insert(schema.components).values([
    { id: componentIds.frontend, name: "Frontend", description: "React/Next.js web application", createdAt: now },
    { id: componentIds.backend, name: "Backend API", description: "REST API endpoints and business logic", createdAt: now },
    { id: componentIds.database, name: "Database", description: "Data models and migrations", createdAt: now },
    { id: componentIds.auth, name: "Authentication", description: "User auth and authorization", createdAt: now },
    { id: componentIds.payments, name: "Payments", description: "Payment processing integration", createdAt: now },
    { id: componentIds.mobile, name: "Mobile App", description: "React Native mobile application", createdAt: now },
    { id: componentIds.devops, name: "DevOps", description: "CI/CD pipelines and infrastructure", createdAt: now },
    { id: componentIds.analytics, name: "Analytics", description: "Data analytics and reporting", createdAt: now },
  ]);
  console.log("  8 components created");

  // Team Members
  const memberIds = {
    alice: randomUUID(),
    bob: randomUUID(),
    carol: randomUUID(),
    dave: randomUUID(),
    eve: randomUUID(),
  };

  await db.insert(schema.teamMembers).values([
    { id: memberIds.alice, name: "Alice Chen", role: "Senior Frontend Developer", email: "alice@example.com", housekeepingAllocation: 20, createdAt: now, updatedAt: now },
    { id: memberIds.bob, name: "Bob Smith", role: "Backend Developer", email: "bob@example.com", housekeepingAllocation: 15, createdAt: now, updatedAt: now },
    { id: memberIds.carol, name: "Carol Davis", role: "Full Stack Developer", email: "carol@example.com", housekeepingAllocation: 20, createdAt: now, updatedAt: now },
    { id: memberIds.dave, name: "Dave Wilson", role: "DevOps Engineer", email: "dave@example.com", housekeepingAllocation: 25, createdAt: now, updatedAt: now },
    { id: memberIds.eve, name: "Eve Martinez", role: "Data Engineer", email: "eve@example.com", housekeepingAllocation: 20, createdAt: now, updatedAt: now },
  ]);
  console.log("  5 team members created");

  // Proficiencies
  await db.insert(schema.proficiencies).values([
    { teamMemberId: memberIds.alice, componentId: componentIds.frontend, level: "EXPERT" },
    { teamMemberId: memberIds.alice, componentId: componentIds.mobile, level: "INTERMEDIATE" },
    { teamMemberId: memberIds.alice, componentId: componentIds.auth, level: "BEGINNER" },
    { teamMemberId: memberIds.bob, componentId: componentIds.backend, level: "EXPERT" },
    { teamMemberId: memberIds.bob, componentId: componentIds.database, level: "EXPERT" },
    { teamMemberId: memberIds.bob, componentId: componentIds.auth, level: "INTERMEDIATE" },
    { teamMemberId: memberIds.carol, componentId: componentIds.frontend, level: "INTERMEDIATE" },
    { teamMemberId: memberIds.carol, componentId: componentIds.backend, level: "INTERMEDIATE" },
    { teamMemberId: memberIds.carol, componentId: componentIds.database, level: "BEGINNER" },
    { teamMemberId: memberIds.carol, componentId: componentIds.payments, level: "EXPERT" },
    { teamMemberId: memberIds.dave, componentId: componentIds.devops, level: "EXPERT" },
    { teamMemberId: memberIds.dave, componentId: componentIds.backend, level: "BEGINNER" },
    { teamMemberId: memberIds.dave, componentId: componentIds.database, level: "INTERMEDIATE" },
    { teamMemberId: memberIds.eve, componentId: componentIds.analytics, level: "EXPERT" },
    { teamMemberId: memberIds.eve, componentId: componentIds.database, level: "EXPERT" },
    { teamMemberId: memberIds.eve, componentId: componentIds.backend, level: "BEGINNER" },
  ]);
  console.log("  16 proficiencies created");

  // CI Tickets
  const ticketIds = {
    t1: randomUUID(),
    t2: randomUUID(),
    t3: randomUUID(),
    t4: randomUUID(),
    t5: randomUUID(),
    t6: randomUUID(),
  };

  await db.insert(schema.ciTickets).values([
    { id: ticketIds.t1, title: "Homepage Redesign", description: "Complete redesign of the landing page", startDate: "2026-02-15", endDate: "2026-03-15", status: "IN_PROGRESS", createdAt: now, updatedAt: now },
    { id: ticketIds.t2, title: "Payment Gateway Migration", description: "Migrate from Stripe v2 to v3", startDate: "2026-02-20", endDate: "2026-03-20", status: "OPEN", createdAt: now, updatedAt: now },
    { id: ticketIds.t3, title: "User Auth Overhaul", description: "Implement OAuth2 and MFA", startDate: "2026-03-01", endDate: "2026-04-01", status: "OPEN", createdAt: now, updatedAt: now },
    { id: ticketIds.t4, title: "Analytics Dashboard v2", description: "New analytics dashboard with real-time data", startDate: "2026-03-10", endDate: "2026-04-10", status: "OPEN", createdAt: now, updatedAt: now },
    { id: ticketIds.t5, title: "Mobile App Performance", description: "Optimize mobile app loading times", startDate: "2026-02-10", endDate: "2026-02-28", status: "IN_PROGRESS", createdAt: now, updatedAt: now },
    { id: ticketIds.t6, title: "CI/CD Pipeline Upgrade", description: "Migrate to GitHub Actions", startDate: "2026-03-05", endDate: "2026-03-25", status: "OPEN", createdAt: now, updatedAt: now },
  ]);
  console.log("  6 CI tickets created");

  // Ticket-Component associations
  await db.insert(schema.ciTicketComponents).values([
    { ciTicketId: ticketIds.t1, componentId: componentIds.frontend },
    { ciTicketId: ticketIds.t1, componentId: componentIds.backend },
    { ciTicketId: ticketIds.t2, componentId: componentIds.payments },
    { ciTicketId: ticketIds.t2, componentId: componentIds.backend },
    { ciTicketId: ticketIds.t3, componentId: componentIds.auth },
    { ciTicketId: ticketIds.t3, componentId: componentIds.backend },
    { ciTicketId: ticketIds.t3, componentId: componentIds.frontend },
    { ciTicketId: ticketIds.t4, componentId: componentIds.analytics },
    { ciTicketId: ticketIds.t4, componentId: componentIds.database },
    { ciTicketId: ticketIds.t4, componentId: componentIds.frontend },
    { ciTicketId: ticketIds.t5, componentId: componentIds.mobile },
    { ciTicketId: ticketIds.t5, componentId: componentIds.frontend },
    { ciTicketId: ticketIds.t6, componentId: componentIds.devops },
  ]);
  console.log("  13 ticket-component associations created");

  // Assignments
  await db.insert(schema.assignments).values([
    { teamMemberId: memberIds.alice, ciTicketId: ticketIds.t1, allocationPercentage: 40, createdAt: now, updatedAt: now },
    { teamMemberId: memberIds.carol, ciTicketId: ticketIds.t1, allocationPercentage: 20, createdAt: now, updatedAt: now },
    { teamMemberId: memberIds.carol, ciTicketId: ticketIds.t2, allocationPercentage: 30, createdAt: now, updatedAt: now },
    { teamMemberId: memberIds.bob, ciTicketId: ticketIds.t2, allocationPercentage: 25, createdAt: now, updatedAt: now },
    { teamMemberId: memberIds.alice, ciTicketId: ticketIds.t5, allocationPercentage: 30, createdAt: now, updatedAt: now },
    { teamMemberId: memberIds.dave, ciTicketId: ticketIds.t6, allocationPercentage: 40, createdAt: now, updatedAt: now },
    { teamMemberId: memberIds.eve, ciTicketId: ticketIds.t4, allocationPercentage: 50, createdAt: now, updatedAt: now },
    { teamMemberId: memberIds.bob, ciTicketId: ticketIds.t3, allocationPercentage: 35, createdAt: now, updatedAt: now },
    { teamMemberId: memberIds.alice, ciTicketId: ticketIds.t3, allocationPercentage: 20, createdAt: now, updatedAt: now },
    { teamMemberId: memberIds.dave, ciTicketId: ticketIds.t4, allocationPercentage: 15, createdAt: now, updatedAt: now },
  ]);
  console.log("  10 assignments created");

  console.log("Seed complete!");
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
