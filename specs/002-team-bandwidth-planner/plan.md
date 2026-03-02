# Implementation Plan: Team Bandwidth Planner (002)

**Branch**: `002-team-bandwidth-planner` | **Date**: 2026-03-01 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/002-team-bandwidth-planner/spec.md`

## Summary

Extend the existing Team Bandwidth Planner (Spring Boot 3 backend + React/Vite frontend, SQLite)
to implement Constitution v1.1.0 principles V–VIII:

1. Replace per-member `housekeepingAllocation` with a **team-level configurable capacity reserve**
   (default 20%), stored in a singleton `CapacityReserveConfiguration` table.
2. Add **ROM T-shirt sizing** (XS → XXXL) and **complexity flags** to CI tickets; block
   XXL/XXXL from assignment until decomposed.
3. Upgrade **feasibility assessment** to use the ROM sizing table for resource/calendar-week
   projections and expand the horizon from 90 to 180 days (6 months).
4. Add **scenario planning**: a stateless endpoint that simulates pausing one or more active
   CI tickets and returns a recalculated earliest start date — without persisting any changes.

All changes are **additive migrations** on an existing SQLite schema using
`spring.jpa.hibernate.ddl-auto=update`.

## Technical Context

**Language/Version**: Java 21 (backend), TypeScript 5.5 (frontend)
**Primary Dependencies**: Spring Boot 3.4.2, Spring Data JPA, Spring Validation (backend);
  React 18, React Router DOM 6.22, Tailwind CSS 3.4, Vite 5.4 (frontend)
**Storage**: SQLite via `sqlite-jdbc` 3.45.3.0 + Hibernate Community Dialects; file `dev.db`
**Testing**: JUnit 5 via `spring-boot-starter-test`; existing tests in
  `src/test/java/com/bandwidth/planner/service/`
**Target Platform**: Local web application; backend on port 8080, frontend dev server port 5173
**Project Type**: Web application — Spring Boot backend (`src/`) + React/Vite frontend (`frontend/`)
**Performance Goals**: Feasibility assessment and scenario recalculation within 3–5 seconds
  for teams up to 50 members and 200 active CI tickets (per SC-005, SC-007)
**Constraints**: SQLite single-file database; `ddl-auto=update` for schema migrations;
  CORS configured for `http://localhost:5173`; scenario results are NOT persisted
**Scale/Scope**: Single team; up to 50 members, 200 active tickets, 8 ROM sizes, 5 complexity flags

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Gate | Status |
|-----------|------|--------|
| I. Code Quality | Functions ≤40 lines; single responsibility; no dead code; descriptive naming | ✅ Enforced — existing services will be refactored where ROM/reserve logic is added |
| II. Testing Standards | Unit tests for new services; existing tests must not regress | ✅ New service tests required for `CapacityReserveService`, updated `BandwidthService`, `FeasibilityService` |
| III. UX Consistency | Loading/empty/error states on all new views; keyboard nav | ✅ Existing React patterns reused; new reserve config and scenario pages follow same structure |
| IV. Performance | API responses <200ms p95; feasibility/scenario within 5s | ✅ ROM calculation is in-memory; feasibility loop bounded to 180 days × 50 members |
| V. Team Capacity Reserve | Team-level reserve replaces per-member housekeeping; configurable; enforced on assignment | ✅ Core deliverable — `CapacityReserveConfiguration` singleton; `BandwidthService` updated |
| VI. ROM Sizing | ROM required on every CI ticket; XXL/XXXL blocked from assignment | ✅ `romSize` enum added to `CITicket`; validation gate added to `AssignmentService` |
| VII. Feasibility | ROM-aware start date; 6-month horizon; gap communication | ✅ `FeasibilityService` extended with ROM table lookup and 180-day lookahead |
| VIII. Scenario Planning | Non-destructive simulation; side-by-side comparison supported | ✅ Stateless `POST /api/scenarios/feasibility`; no DB writes |

**No violations. Ready to proceed.**

## Project Structure

### Documentation (this feature)

```text
specs/002-team-bandwidth-planner/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/
│   └── api.md           # Phase 1 output
└── tasks.md             # Phase 2 output (/speckit.tasks)
```

### Source Code (repository root)

```text
# Backend (Spring Boot)
src/main/java/com/bandwidth/planner/
├── entity/
│   ├── TeamMember.java              # MODIFY: remove housekeepingAllocation field
│   ├── CITicket.java                # MODIFY: add romSize, complexityFlags
│   ├── CapacityReserveConfiguration.java  # NEW
│   ├── enums/
│   │   ├── RomSize.java             # NEW
│   │   ├── ComplexityFlag.java      # NEW
│   │   ├── TicketStatus.java        # unchanged
│   │   └── ProficiencyLevel.java    # unchanged
│   ├── Assignment.java              # unchanged
│   ├── CITicketComponent.java       # unchanged
│   ├── Component.java               # unchanged
│   └── Proficiency.java             # unchanged
├── repository/
│   └── CapacityReserveRepository.java  # NEW
├── service/
│   ├── CapacityReserveService.java  # NEW
│   ├── BandwidthService.java        # MODIFY: team-level reserve logic
│   ├── FeasibilityService.java      # MODIFY: ROM-aware + 180-day lookahead
│   ├── ScenarioService.java         # NEW
│   └── AssignmentService.java       # MODIFY: reserve enforcement gate
├── controller/
│   ├── CapacityReserveController.java  # NEW
│   └── ScenarioController.java         # NEW
├── dto/
│   ├── request/
│   │   ├── UpdateCapacityReserveRequest.java  # NEW
│   │   ├── ScenarioFeasibilityRequest.java    # NEW
│   │   ├── CreateCITicketRequest.java         # MODIFY: add romSize, complexityFlags
│   │   └── UpdateCITicketRequest.java         # MODIFY: add romSize, complexityFlags
│   └── response/
│       ├── CapacityReserveResponse.java       # NEW
│       ├── BandwidthResponse.java             # MODIFY: team-level reserve fields
│       ├── FeasibilityResponse.java           # MODIFY: add romProjection field
│       └── ScenarioResponse.java              # NEW

# Frontend (React/Vite)
frontend/src/
├── types/
│   └── index.ts                     # MODIFY: remove housekeepingAllocation, add ROM types
├── api/
│   ├── capacity-reserve.ts          # NEW
│   ├── scenarios.ts                 # NEW
│   ├── ci-tickets.ts                # MODIFY: include romSize, complexityFlags
│   └── dashboard.ts                 # MODIFY: team-level reserve fields
├── pages/
│   ├── CapacitySettingsPage.tsx     # NEW
│   └── ScenarioPlannerPage.tsx      # NEW
└── components/features/
    ├── RomSizeBadge.tsx             # NEW
    ├── CapacityReserveBar.tsx       # NEW
    └── ScenarioComparison.tsx       # NEW
```

**Structure Decision**: Web application layout (Option 2). Backend in `src/`, frontend in
`frontend/`. No new top-level projects. All changes extend existing packages.

## Complexity Tracking

> No constitution violations requiring justification.
