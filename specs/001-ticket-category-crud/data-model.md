# Data Model: CI Ticket Category Management

**Branch**: `001-ticket-category-crud` | **Date**: 2026-05-28

---

## New Entity: TicketCategory

```
TicketCategory
├── id          : String (UUID, PK, system-assigned, immutable)
├── name        : String (max 100, required, unique)
└── description : String (max 500, optional, nullable)
```

**Constraints**:
- `name` is non-blank, trimmed, max 100 characters
- `name` must be unique across all `TicketCategory` rows (DB unique index + service-level check)
- `id` is a UUID generated at creation; never changes

**Relationships**:
- One `TicketCategory` ← referenced by → zero or more `CITicket` rows (via `category_id` FK)

---

## Modified Entity: CITicket

**Remove**: `@ElementCollection Set<String> categories` (backed by `ci_ticket_category` table)  
**Add**: `@ManyToOne(optional=true) TicketCategory category` (backed by `category_id` column on `ci_ticket`)

```
CITicket (changes only)
├── category_id : String FK → TicketCategory.id  (nullable, optional)
└── [remove]    : categories @ElementCollection (orphaned table ci_ticket_category no longer written to)
```

**Migration behaviour** (Hibernate ddl-auto=update):
- Adds `category_id` column (nullable VARCHAR) to `ci_ticket` table automatically
- Orphaned `ci_ticket_category` table is left in place, no longer populated
- All existing tickets start with `category_id = NULL`

---

## Validation Rules

| Field | Rule |
|---|---|
| TicketCategory.name | Required, non-blank, max 100 chars, unique |
| TicketCategory.description | Optional, max 500 chars |
| CITicket.category | Optional (nullable); if set, must reference a valid TicketCategory ID |

---

## State Transitions

`TicketCategory` has no status/state machine. CRUD operations apply directly.

**Deletion guard**: A `TicketCategory` MUST NOT be deleted if `count(CITicket where category_id = ?)` > 0. Service throws `ConflictException` with message: `"Category '<name>' is used by N ticket(s) and cannot be deleted."`.

---

## Database Tables Summary

### New table: `ticket_category`

| Column | Type | Constraints |
|---|---|---|
| id | VARCHAR | PK |
| name | VARCHAR(100) | NOT NULL, UNIQUE |
| description | VARCHAR(500) | NULL |

### Modified table: `ci_ticket`

| Column | Type | Constraints |
|---|---|---|
| category_id | VARCHAR | FK → ticket_category.id, NULL |

### Orphaned (no longer written): `ci_ticket_category`

Left in place by Hibernate `update` mode. Contains historic free-form strings. No new rows will be written.
