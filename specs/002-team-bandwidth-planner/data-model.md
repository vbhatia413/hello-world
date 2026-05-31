# Data Model: Team Bandwidth Planner (002)

**Branch**: `002-team-bandwidth-planner` | **Date**: 2026-03-01
**Constitution**: Aligned to v1.1.0 (Principles V–VIII)

---

## Schema Changes Overview

| Entity / Table | Change |
|----------------|--------|
| `TeamMember` | REMOVE `housekeepingAllocation` field |
| `CITicket` | ADD `romSize` (enum), ADD `complexityFlags` (@ElementCollection) |
| `CapacityReserveConfiguration` | NEW singleton table |
| `ci_ticket_complexity_flag` | NEW join table (via @ElementCollection) |
| `RomSize` enum | NEW |
| `ComplexityFlag` enum | NEW |

---

## Entities

### TeamMember *(modified)*

```
TeamMember {
  id:                   String (UUID, PK)
  name:                 String (not null, max 200)
  role:                 String (not null, max 100)
  email:                String (not null, unique)
  // REMOVED: housekeepingAllocation (replaced by team-level CapacityReserveConfiguration)
  createdAt:            Instant (not null, immutable)
  updatedAt:            Instant (not null)
  proficiencies:        List<Proficiency> (cascade ALL, orphanRemoval)
  assignments:          List<Assignment>
}
```

**Validation rules**:
- `name` required, 1–200 chars
- `email` required, valid email format, unique
- `role` required, 1–100 chars

**Relationships**:
- One TeamMember → many Proficiency (owned side)
- One TeamMember → many Assignment

---

### CITicket *(modified)*

```
CITicket {
  id:                   String (UUID, PK)
  title:                String (not null, max 200)
  description:          String (nullable, max 2000)
  startDate:            LocalDate (not null)
  endDate:              LocalDate (not null)
  status:               TicketStatus enum (not null, default OPEN)
  romSize:              RomSize enum (not null)            ← NEW
  complexityFlags:      Set<ComplexityFlag>                ← NEW (@ElementCollection)
  createdAt:            Instant (not null, immutable)
  updatedAt:            Instant (not null)
  ticketComponents:     Set<CITicketComponent> (cascade ALL, orphanRemoval)
  assignments:          Set<Assignment> (cascade ALL, orphanRemoval)
}
```

**Validation rules**:
- `title` required, 1–200 chars
- `startDate` required; must be before or equal to `endDate`
- `endDate` required
- `romSize` required — ticket cannot be saved without a ROM size
- `status` transitions enforced: OPEN → IN_PROGRESS | CANCELLED;
  IN_PROGRESS → COMPLETED | CANCELLED; COMPLETED and CANCELLED are terminal
- `complexityFlags` optional; subset of ComplexityFlag enum values

**Business rules**:
- A ticket with `romSize` of XXL or XXXL MUST NOT be assigned to team members
  until its status is updated to a decomposed state (enforced in `AssignmentService`)
- `endDate` must be >= `startDate`

**Relationships**:
- One CITicket → many CITicketComponent (owned; impacted components)
- One CITicket → many Assignment

---

### CapacityReserveConfiguration *(new)*

```
CapacityReserveConfiguration {
  id:                   String (PK, always "singleton")
  reservePercentage:    int (not null, 1–50, default 20)
  updatedAt:            Instant (not null)
}
```

**Validation rules**:
- `reservePercentage` must be between 1 and 50 (inclusive)
- Only one row ever exists; seeded by `DataSeeder` on first boot

**Business rules**:
- All bandwidth calculations and feasibility assessments read this value
- Changing it immediately affects all future calculations
- No history is kept (last-write wins)

---

### RomSize *(new enum)*

```
RomSize {
  XS   (minLoeDays=0,   maxLoeDays=10,  minLoeWeeks=1,  maxLoeWeeks=2,
         minElapsedWeeks=1,  maxElapsedWeeks=3,  requiresDecomposition=false)
  S    (minLoeDays=10,  maxLoeDays=20,  minLoeWeeks=2,  maxLoeWeeks=4,
         minElapsedWeeks=3,  maxElapsedWeeks=6,  requiresDecomposition=false)
  M    (minLoeDays=20,  maxLoeDays=40,  minLoeWeeks=4,  maxLoeWeeks=8,
         minElapsedWeeks=6,  maxElapsedWeeks=12, requiresDecomposition=false)
  ML   (minLoeDays=40,  maxLoeDays=70,  minLoeWeeks=8,  maxLoeWeeks=14,
         minElapsedWeeks=6,  maxElapsedWeeks=12, requiresDecomposition=false)
  L    (minLoeDays=70,  maxLoeDays=120, minLoeWeeks=14, maxLoeWeeks=24,
         minElapsedWeeks=null, maxElapsedWeeks=null, requiresDecomposition=false)
  XL   (minLoeDays=120, maxLoeDays=190, minLoeWeeks=24, maxLoeWeeks=38,
         minElapsedWeeks=null, maxElapsedWeeks=null, requiresDecomposition=false)
  XXL  (minLoeDays=190, maxLoeDays=384, minLoeWeeks=38, maxLoeWeeks=78,
         minElapsedWeeks=null, maxElapsedWeeks=null, requiresDecomposition=true)
  XXXL (minLoeDays=385, maxLoeDays=null, minLoeWeeks=78, maxLoeWeeks=null,
         minElapsedWeeks=null, maxElapsedWeeks=null, requiresDecomposition=true)
}
```

Note: `null` for elapsed weeks on L/XL/XXL/XXXL means "varies — needs design
and resource count". For feasibility calculation purposes, use `minLoeWeeks` as
a conservative resource-need estimate.

---

### ComplexityFlag *(new enum)*

```
ComplexityFlag {
  MULTIPLE_SERVICES           // Multiple services or products involved
  MULTIPLE_GROUPS             // Multiple groups involved on same service
  NEW_COMPONENT               // Brand-new service or component
  NEEDS_DESIGN_ARCHITECTURE   // Design and architecture work required
  E2E_CUSTOMER_TESTING        // End-to-end customer testing required
}
```

---

### Assignment *(unchanged)*

```
Assignment {
  id:                   String (UUID, PK)
  teamMember:           TeamMember (ManyToOne, not null)
  ciTicket:             CITicket (ManyToOne, not null)
  allocationPercentage: int (not null, 1–100)
  createdAt:            Instant (not null, immutable)
  updatedAt:            Instant (not null)
}
Unique constraint: (team_member_id, ci_ticket_id)
```

---

### Component *(unchanged)*

```
Component {
  id:          String (UUID, PK)
  name:        String (not null, unique, max 100)
  description: String (nullable, max 500)
  createdAt:   Instant (not null, immutable)
}
```

---

### Proficiency *(unchanged)*

```
Proficiency {
  id:         String (UUID, PK)
  teamMember: TeamMember (ManyToOne, not null)
  component:  Component (ManyToOne, not null)
  level:      ProficiencyLevel enum (not null)
}
Unique constraint: (team_member_id, component_id)

ProficiencyLevel { BEGINNER (weight=1), INTERMEDIATE (weight=2), EXPERT (weight=3) }
```

---

## Bandwidth Calculation Model

```
memberCount      = total number of TeamMembers
totalCapacity    = memberCount × 100
reservePool      = floor(totalCapacity × reservePercentage / 100)
assignablePool   = totalCapacity - reservePool

-- For a given date range --
totalAssigned    = SUM of allocationPercentage for all active Assignments
                   whose ciTicket overlaps the date range and status ∈ {OPEN, IN_PROGRESS}
remainingPool    = assignablePool - totalAssigned

-- Assignment gate --
BLOCK if: totalAssigned + newAllocationPercentage > assignablePool
```

## Scenario Planning Model

Scenarios are **stateless and ephemeral** — never persisted.

```
ScenarioInput {
  componentIds:      List<String>    // target ticket components
  romSize:           RomSize         // target ticket ROM size
  requestedStart:    LocalDate       // preferred start date
  pausedTicketIds:   List<String>    // IDs of active tickets to exclude from capacity
}

ScenarioOutput {
  scenario:          ScenarioSummary // which tickets were paused + freed capacity
  feasibility:       FeasibilityData // same structure as regular feasibility
}
```

The scenario service filters out paused tickets from assignment overlap queries,
then runs the standard feasibility algorithm on the reduced load.

## Entity Relationship Summary

```
TeamMember ──< Proficiency >── Component
TeamMember ──< Assignment >── CITicket ──< CITicketComponent >── Component
CapacityReserveConfiguration  (singleton, no FK relationships)
CITicket.complexityFlags      (ElementCollection → ci_ticket_complexity_flag)
```
