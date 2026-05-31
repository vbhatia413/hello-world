# Data Model: Team Bandwidth Planner

**Date**: 2026-02-14
**Feature**: 001-team-bandwidth-planner
**Source**: spec.md Key Entities + Functional Requirements

## Entity Relationship Diagram (Textual)

```text
TeamMember 1──N Proficiency N──1 Component
     │
     1
     │
     N
Assignment
     N
     │
     1
     │
CITicket N──N Component (via CITicketComponent)
```

## Entities

### TeamMember

| Field | Type | Constraints |
|-------|------|-------------|
| id | UUID | PK, auto-generated |
| name | string | NOT NULL, max 200 chars |
| role | string | NOT NULL, max 100 chars |
| email | string | UNIQUE, NOT NULL |
| housekeepingAllocation | integer | NOT NULL, default 20, range 0-100 |
| createdAt | datetime | NOT NULL, auto-set |
| updatedAt | datetime | NOT NULL, auto-updated |

**Validation Rules**:
- `housekeepingAllocation` MUST be between 0 and 100 inclusive.
- `email` MUST be a valid email format.
- `name` MUST NOT be empty or whitespace-only.

### Component

| Field | Type | Constraints |
|-------|------|-------------|
| id | UUID | PK, auto-generated |
| name | string | UNIQUE, NOT NULL, max 100 chars |
| description | string | nullable, max 500 chars |
| createdAt | datetime | NOT NULL, auto-set |

**Validation Rules**:
- `name` MUST be unique (case-insensitive).
- `name` MUST NOT be empty or whitespace-only.

### Proficiency

Represents a team member's skill level for a specific component.

| Field | Type | Constraints |
|-------|------|-------------|
| id | UUID | PK, auto-generated |
| teamMemberId | UUID | FK → TeamMember.id, NOT NULL |
| componentId | UUID | FK → Component.id, NOT NULL |
| level | enum | NOT NULL, one of: EXPERT, INTERMEDIATE, BEGINNER |

**Validation Rules**:
- The pair (`teamMemberId`, `componentId`) MUST be unique (one
  proficiency per member per component).
- Deleting a TeamMember MUST cascade-delete their Proficiency
  records.
- Deleting a Component MUST cascade-delete associated
  Proficiency records.

**Proficiency Level Weights** (for match scoring):
- EXPERT = 3
- INTERMEDIATE = 2
- BEGINNER = 1

### CITicket

| Field | Type | Constraints |
|-------|------|-------------|
| id | UUID | PK, auto-generated |
| title | string | NOT NULL, max 200 chars |
| description | string | nullable, max 2000 chars |
| startDate | date | NOT NULL |
| endDate | date | NOT NULL |
| status | enum | NOT NULL, default OPEN |
| createdAt | datetime | NOT NULL, auto-set |
| updatedAt | datetime | NOT NULL, auto-updated |

**Status Values**: OPEN, IN_PROGRESS, COMPLETED, CANCELLED

**State Transitions**:
```text
OPEN → IN_PROGRESS → COMPLETED
OPEN → CANCELLED
IN_PROGRESS → CANCELLED
```

**Validation Rules**:
- `endDate` MUST be on or after `startDate`.
- `title` MUST NOT be empty or whitespace-only.
- Transition to COMPLETED MUST release bandwidth for all
  assignments after the completion date.
- CANCELLED tickets MUST release all assigned bandwidth.

### CITicketComponent

Join table linking CI tickets to their impacted components.

| Field | Type | Constraints |
|-------|------|-------------|
| id | UUID | PK, auto-generated |
| ciTicketId | UUID | FK → CITicket.id, NOT NULL |
| componentId | UUID | FK → Component.id, NOT NULL |

**Validation Rules**:
- The pair (`ciTicketId`, `componentId`) MUST be unique.
- Deleting a CITicket MUST cascade-delete associated
  CITicketComponent records.
- A CITicket MUST have at least one impacted component.

### Assignment

| Field | Type | Constraints |
|-------|------|-------------|
| id | UUID | PK, auto-generated |
| teamMemberId | UUID | FK → TeamMember.id, NOT NULL |
| ciTicketId | UUID | FK → CITicket.id, NOT NULL |
| allocationPercentage | integer | NOT NULL, range 1-100 |
| createdAt | datetime | NOT NULL, auto-set |
| updatedAt | datetime | NOT NULL, auto-updated |

**Validation Rules**:
- The pair (`teamMemberId`, `ciTicketId`) MUST be unique (one
  assignment per member per ticket).
- `allocationPercentage` MUST be between 1 and 100 inclusive.
- Creating or updating an assignment MUST trigger a bandwidth
  validation check: for every date in the CI ticket's range,
  the team member's total allocation (housekeeping + sum of all
  active assignment percentages) MUST NOT exceed 100% without
  generating a warning.
- Deleting a TeamMember with active assignments MUST be blocked
  until assignments are removed or reassigned.

## Indexes

| Table | Columns | Purpose |
|-------|---------|---------|
| TeamMember | email | Unique lookup |
| Proficiency | teamMemberId, componentId | Unique constraint + member lookups |
| CITicket | startDate, endDate | Date range queries for bandwidth |
| CITicket | status | Filter active tickets |
| CITicketComponent | ciTicketId, componentId | Unique constraint + ticket lookups |
| Assignment | teamMemberId | Member bandwidth queries |
| Assignment | ciTicketId | Ticket assignment queries |

## Computed Values (not stored)

These values are derived at query time, not stored in the
database:

- **Available Bandwidth**: For a team member in a date range:
  `100 - housekeepingAllocation - SUM(allocationPercentage)`
  where assignments overlap the queried date range.
- **Proficiency Match Score**: For a team member and CI ticket:
  `SUM(proficiency_weight) / (ticket_component_count * 3) * 100`
  where the sum is over components that appear in both the
  member's proficiencies and the ticket's impacted components.
  A score of 100% means the member is an Expert in every
  impacted component.
