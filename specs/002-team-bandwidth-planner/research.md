# Research: Team Bandwidth Planner (002)

**Branch**: `002-team-bandwidth-planner` | **Date**: 2026-03-01
**Purpose**: Resolve all technical unknowns before Phase 1 design

---

## Decision 1: Team-Level Capacity Reserve Storage

**Decision**: Store the capacity reserve as a **singleton row** in a new
`capacity_reserve_configuration` table with a fixed primary key (`"singleton"`).
Use Spring Data JPA `findById("singleton")` to load it; seed the default (20%)
via `DataSeeder` on first boot if absent.

**Rationale**: The reserve is a single team-wide setting. A singleton table is
the simplest approach that integrates cleanly with JPA, avoids application
properties, and makes the value visible and editable via a REST endpoint without
any config-file redeploys.

**Alternatives considered**:
- `application.properties` entry → rejected: requires restart to change; not
  user-configurable at runtime.
- In-memory singleton bean → rejected: loses value on restart; violates FR-018
  (persist across sessions).
- Generic key-value settings table → rejected: over-engineered for a single
  value; makes typed access awkward.

---

## Decision 2: ROM Size Representation

**Decision**: Add a `RomSize` Java enum (XS, S, M, ML, L, XL, XXL, XXXL) stored
as `EnumType.STRING` on `CITicket`. The enum carries LOE and elapsed-time ranges
as constructor arguments so the sizing table is co-located with the type.

```
RomSize { name, minLoeDays, maxLoeDays, minLoeWeeks, maxLoeWeeks,
           minElapsedWeeks, maxElapsedWeeks, requiresPhaseDecomposition }
```

Sizes XXL and XXXL set `requiresPhaseDecomposition = true`.

**Rationale**: Embedding the sizing table in the enum avoids a separate DB table,
keeps the data close to the type, and makes it available on both backend
validation and frontend display without an extra API call.

**Alternatives considered**:
- Separate `rom_size_config` DB table → rejected: the sizing table is fixed
  (from the SDLC constitution); making it editable adds scope not required.
- Plain string field with frontend-only validation → rejected: violates
  Constitution Principle VI which requires the ROM table to drive
  backend calculations.

---

## Decision 3: Complexity Flags Representation

**Decision**: Store complexity flags as a `@ElementCollection` of a `ComplexityFlag`
enum on `CITicket`, persisted in a join table `ci_ticket_complexity_flag`.

```
ComplexityFlag {
  MULTIPLE_SERVICES,
  MULTIPLE_GROUPS,
  NEW_COMPONENT,
  NEEDS_DESIGN_ARCHITECTURE,
  E2E_CUSTOMER_TESTING
}
```

**Rationale**: `@ElementCollection` with an enum is the standard JPA pattern for
a set of discrete flags on an entity. It avoids a bitmask (hard to read/debug)
and keeps flags queryable if needed in future.

**Alternatives considered**:
- Bitmask integer column → rejected: opaque, hard to validate, poor debuggability.
- Separate boolean columns per flag → rejected: schema must change for every new
  flag; 5 columns is boilerplate-heavy.
- JSON column → rejected: SQLite supports it but Hibernate's JSON type support
  with Community Dialects is inconsistent.

---

## Decision 4: Bandwidth Calculation Model Change

**Decision**: Refactor `BandwidthService` to use a **team-level reserve** instead
of per-member `housekeepingAllocation`.

New formula:
```
totalTeamCapacity   = memberCount × 100
reservePool         = totalTeamCapacity × reservePercentage / 100
assignablePool      = totalTeamCapacity - reservePool
totalAssigned       = sum of all active assignment allocationPercentage values
remainingCapacity   = assignablePool - totalAssigned
```

Assignment gate: block if `totalAssigned + newAllocation > assignablePool`.

`TeamMember.housekeepingAllocation` field is **removed** from the entity and
**dropped** from the schema via `ddl-auto=update` on next boot (Hibernate will
not drop the column automatically — add a `@Column` migration note to remove it
manually or via a Flyway/Liquibase script, but since this project uses
`ddl-auto=update`, the old column will remain harmless until cleaned up).

**Rationale**: Directly implements Constitution Principle V. The team-level view
aligns with how capacity planning is done in practice (aggregate team pool, not
per-head).

**Alternatives considered**:
- Keep per-member allocation + add team-level cap → rejected: two conflicting
  models would confuse the dashboard and violate the constitution's explicit
  replacement directive.

---

## Decision 5: Feasibility Service — ROM-Aware Projection

**Decision**: Extend `FeasibilityService.assess()` to accept a `romSize` field.
Use the `RomSize` enum to compute:

```
minResourcesNeeded  = ceil(romSize.minLoeDays / (romSize.maxElapsedWeeks × 5))
projectedWeeks      = romSize.minElapsedWeeks (or range if variable)
```

The service then finds the earliest date within a **180-day window** when
`remainingCapacity >= minResourcesNeeded × 100` (i.e., enough full-time
equivalent slots are free after the reserve deduction).

For XXL/XXXL tickets, the service returns a `phasesRequired: true` flag and
does not project a start date.

**Rationale**: ROM-driven projection directly answers "when can we start?" using
the SDLC estimating table from the constitution. Expanding from 90 to 180 days
satisfies FR-014 (6-month horizon).

**Alternatives considered**:
- Ask team lead to input resource count manually → rejected: contradicts the
  purpose of ROM sizing, which is to derive that automatically.
- Machine learning forecast → rejected: massively over-engineered for the scope.

---

## Decision 6: Scenario Planning — Stateless Endpoint

**Decision**: Implement scenario planning as a **stateless POST endpoint**
`POST /api/scenarios/feasibility`. It accepts the same payload as the regular
feasibility assessment plus a `pausedTicketIds: List<String>` field. The service
filters out paused tickets from capacity calculations and returns the scenario
result without persisting anything.

Multiple scenarios are compared client-side by the frontend calling the endpoint
multiple times with different `pausedTicketIds` combinations and displaying
results side by side.

**Rationale**: Stateless scenarios are trivially non-destructive (FR-015,
Principle VIII) and require no new DB schema. The cost of recomputing on each
call is negligible for the target scale (50 members, 200 tickets).

**Alternatives considered**:
- Persist scenarios in DB for later retrieval → rejected: the spec explicitly
  states scenarios are session-only and must not modify any data.
- WebSocket for live recalculation → rejected: unnecessary complexity; a simple
  REST call completes in <3s.

---

## Decision 7: Schema Migration Strategy

**Decision**: Use `ddl-auto=update` (already configured) for new columns and
tables. Document manual cleanup steps for the removed `housekeeping_allocation`
column in `quickstart.md`. No Flyway/Liquibase introduced.

**Rationale**: The project already uses `ddl-auto=update`. Introducing a migration
framework is out of scope for this feature. The old column is harmless (nullable
at DB level) until a future cleanup pass.

**Alternatives considered**:
- Flyway migration scripts → rejected: significant tooling addition out of scope;
  the project has no migration framework today.

---

## Decision 8: Frontend — Reserve Config Page

**Decision**: Add a `CapacitySettingsPage` accessible from the main navigation.
Displays current reserve % with an inline edit form. On save, calls
`PUT /api/capacity-reserve`. All dashboard and feasibility calculations
immediately reflect the new value.

**Rationale**: FR-003 requires the reserve to be configurable by the team lead
and visible at all times. A dedicated settings page matches the existing page
structure (`TeamMembersPage`, `CITicketsPage`, `DashboardPage`, etc.).

---

## Summary of Resolved Unknowns

| Unknown | Resolution |
|---------|-----------|
| Where to store the reserve % | Singleton `CapacityReserveConfiguration` table |
| How to represent ROM sizes | `RomSize` enum with sizing data as constructor args |
| How to store complexity flags | `@ElementCollection` of `ComplexityFlag` enum |
| How to change bandwidth formula | Team-level pool; remove per-member field |
| How far ahead to project feasibility | 180 days (6 months) |
| How to implement scenarios | Stateless POST endpoint; no persistence |
| Schema migration for removed column | `ddl-auto=update` + manual cleanup note |
