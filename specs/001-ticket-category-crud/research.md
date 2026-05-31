# Research: CI Ticket Category Management

**Branch**: `001-ticket-category-crud` | **Date**: 2026-05-28

---

## Decision 1: Category Storage Model — Entity vs Element Collection

**Decision**: Replace `@ElementCollection Set<String> categories` on `CITicket` with a `@ManyToOne TicketCategory` entity relationship (one category per ticket, optional).

**Rationale**: The existing `categories` field is a `@ElementCollection` of free-form strings stored in a separate `ci_ticket_category` table. This approach cannot support rename propagation (strings are values, not references). Introducing a proper `TicketCategory` entity with a stable UUID primary key and a foreign key column `category_id` on `ci_ticket` gives us referential integrity, and a rename of the category's `name` field automatically reflects everywhere because all tickets point to the same row.

**Alternatives considered**:
- Keep `@ElementCollection` and sync all tickets on rename: rejected — requires a full table scan and update on every rename; fragile and costly.
- Store category names in a lookup table but keep strings on tickets: rejected — same fragility; defeats the purpose.

---

## Decision 2: One Category per Ticket (not multi-select)

**Decision**: A CI Ticket holds at most one `TicketCategory` reference (a `@ManyToOne` with `optional = true`).

**Rationale**: The user's request describes "a dropdown" (singular) and the spec assumption documents one category per ticket. The existing free-form field was a `Set<String>`, but that was a workaround for the lack of a proper entity. A single foreign key is simpler to model, simpler to render, and sufficient for the stated need.

**Alternatives considered**:
- Many-to-many (`@ManyToMany`): rejected — out of scope per spec; could be added later without breaking existing data.

---

## Decision 3: Schema Migration Strategy

**Decision**: Use Hibernate `ddl-auto=update` (already configured). Add `category_id` column (nullable) to `ci_ticket`. The orphaned `ci_ticket_category` element collection table remains and is dropped manually or ignored — it will no longer be written to.

**Rationale**: Hibernate's `update` mode adds new columns and tables but does not drop existing ones, which is safe. The old `ci_ticket_category` table becomes an orphan after the `@ElementCollection` annotation is removed from the entity; it causes no harm and can be dropped manually.

**Alternatives considered**:
- Flyway/Liquibase migration scripts: better for production but out of scope for this dev-mode SQLite project. The current project has no migration framework and relies entirely on `ddl-auto=update`.

---

## Decision 4: Deletion Protection Strategy

**Decision**: In `TicketCategoryService.delete()`, query `CITicketRepository.existsByCategoryId(String categoryId)` before deleting. Throw `ConflictException` (already exists in the codebase) if any tickets reference the category.

**Rationale**: The spec requires preventing deletion of categories in use. The existing `ConflictException` handler returns a 409 with a structured error response, consistent with how other constraint violations are handled in this codebase (e.g., duplicate team member names).

---

## Decision 5: API Shape for Category on CI Ticket

**Decision**: 
- Request DTOs (`CreateCITicketRequest`, `UpdateCITicketRequest`): replace `List<String> categories` with `String categoryId` (optional, nullable).
- Response DTO (`CITicketResponse`): replace `List<String> categories` with a nested `TicketCategoryRef` object containing `{id, name}`. This gives the frontend both values in one response without an extra fetch.

**Rationale**: Sending the name alongside the ID in the response avoids N+1 fetches on the list view. The frontend only needs to send the ID when creating/updating.

---

## Decision 6: Frontend Navigation

**Decision**: Add a "Categories" nav link to the existing `Layout.tsx` sidebar, alongside the existing navigation items (CI Tickets, Team Members, Components, etc.).

**Rationale**: The spec requires the page be accessible from main navigation. The existing `Layout.tsx` contains the sidebar nav — adding an entry there is consistent with how all other management pages are surfaced.

---

## Decision 7: Unique Name Constraint

**Decision**: Enforce uniqueness at both the database level (`@Column(unique=true)`) and service level (check before insert/update, throw `ConflictException` with a descriptive message).

**Rationale**: Database-level constraint is the safety net; service-level check provides a human-readable error message before hitting the constraint.
