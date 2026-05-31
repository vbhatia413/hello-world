# Implementation Plan: Team Bandwidth Planner

**Branch**: `001-team-bandwidth-planner` | **Date**: 2026-02-14 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-team-bandwidth-planner/spec.md`

## Summary

Build a web application that enables a team lead to manage team
members with component proficiencies, create and manage CI (Comms
Initiative) tickets with date ranges and impacted components,
assign members to tickets with percentage-based allocation, view
a bandwidth dashboard, and run feasibility assessments for new
tickets. The application uses a Next.js full-stack architecture
with SQLite storage, Drizzle ORM, and shadcn/ui components.

## Technical Context

**Language/Version**: TypeScript 5.x
**Primary Dependencies**: Next.js 14 (App Router), Drizzle ORM,
shadcn/ui (Radix UI), Tailwind CSS 3.x, Zod, date-fns
**Storage**: SQLite (file-based via Drizzle)
**Testing**: Vitest + React Testing Library + Playwright
**Target Platform**: Web browser (modern), Node.js 20+ server
**Project Type**: Web application (Next.js full-stack)
**Performance Goals**: Dashboard load <2s, API responses <200ms
p95, feasibility assessment <5s for 50 members / 200 tickets
**Constraints**: Single user (team lead), single team, <200ms p95
API responses, WCAG 2.1 AA accessibility
**Scale/Scope**: 1 team lead, up to 50 team members, up to 200
active CI tickets, ~8 pages/views

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

### Pre-Research Gate (Phase 0)

| Principle | Requirement | Status |
|-----------|-------------|--------|
| I. Code Quality | Type annotations on all public APIs | PASS — TypeScript enforces at compile time |
| I. Code Quality | Static analysis with zero warnings | PASS — ESLint + Prettier configured |
| I. Code Quality | Single-responsibility functions <40 lines | PASS — enforced via linting rules |
| II. Testing Standards | Automated tests for acceptance scenarios | PASS — Vitest + RTL + Playwright |
| II. Testing Standards | Isolated unit tests (no I/O) | PASS — Vitest mocking for DB layer |
| II. Testing Standards | 80% minimum coverage on new code | PASS — Vitest coverage threshold configured |
| III. UX Consistency | WCAG 2.1 AA accessibility | PASS — shadcn/ui on Radix primitives |
| III. UX Consistency | Loading, empty, error states handled | PASS — required in all views |
| III. UX Consistency | Actionable error messages | PASS — Zod validation + structured errors |
| IV. Performance | <200ms p95 API responses | PASS — SQLite + Drizzle lightweight stack |
| IV. Performance | Indexed database queries | PASS — indexes defined in data model |
| IV. Performance | Bundle size budget | PASS — shadcn/ui tree-shakeable |
| Dev Standards | Pinned dependencies | PASS — package-lock.json |
| Dev Standards | Conventional Commits | PASS — enforced via commitlint |
| Dev Standards | No secrets in source | PASS — .env.local for DATABASE_URL only |
| Quality Gates | Pre-commit linting/formatting | PASS — Husky + lint-staged |
| Quality Gates | CI test suite + static analysis | PASS — GitHub Actions workflow |

### Post-Design Gate (Phase 1) — Re-evaluated

All gates remain PASS. The data model uses proper indexes
(per IV. Performance), the API contracts include structured error
responses (per III. UX Consistency), and the service layer
architecture maintains single-responsibility (per I. Code Quality).

No violations to justify.

## Project Structure

### Documentation (this feature)

```text
specs/001-team-bandwidth-planner/
├── plan.md              # This file
├── research.md          # Phase 0: technology decisions
├── data-model.md        # Phase 1: entity definitions
├── quickstart.md        # Phase 1: setup guide
├── contracts/           # Phase 1: API contracts
│   └── api.md           # REST endpoint specifications
└── tasks.md             # Phase 2 output (/speckit.tasks)
```

### Source Code (repository root)

```text
src/
├── app/                     # Next.js App Router
│   ├── api/                 # REST API routes
│   │   ├── team-members/
│   │   │   ├── route.ts         # GET (list), POST (create)
│   │   │   └── [id]/
│   │   │       └── route.ts     # GET, PUT, DELETE
│   │   ├── components/
│   │   │   ├── route.ts
│   │   │   └── [id]/
│   │   │       └── route.ts
│   │   ├── ci-tickets/
│   │   │   ├── route.ts
│   │   │   └── [id]/
│   │   │       ├── route.ts
│   │   │       └── status/
│   │   │           └── route.ts # PATCH (status transition)
│   │   ├── assignments/
│   │   │   ├── route.ts
│   │   │   └── [id]/
│   │   │       └── route.ts
│   │   ├── dashboard/
│   │   │   └── bandwidth/
│   │   │       └── route.ts     # GET (bandwidth breakdown)
│   │   └── feasibility/
│   │       └── route.ts         # POST (assess)
│   ├── dashboard/
│   │   └── page.tsx             # Bandwidth dashboard view
│   ├── team-members/
│   │   ├── page.tsx             # Team roster list
│   │   ├── new/
│   │   │   └── page.tsx         # Add team member form
│   │   └── [id]/
│   │       └── page.tsx         # Edit team member
│   ├── ci-tickets/
│   │   ├── page.tsx             # CI ticket list
│   │   ├── new/
│   │   │   └── page.tsx         # New CI ticket form
│   │   └── [id]/
│   │       └── page.tsx         # CI ticket detail + assignments
│   ├── components-manage/
│   │   └── page.tsx             # Component CRUD
│   ├── layout.tsx               # Root layout + navigation
│   ├── page.tsx                 # Home → redirects to dashboard
│   └── globals.css
├── components/                  # Shared UI components
│   ├── ui/                      # shadcn/ui primitives
│   └── features/                # Feature-specific components
│       ├── bandwidth-bar.tsx
│       ├── proficiency-badge.tsx
│       ├── allocation-form.tsx
│       ├── feasibility-results.tsx
│       └── date-range-picker.tsx
├── lib/
│   ├── db/
│   │   ├── schema.ts            # Drizzle schema definitions
│   │   ├── index.ts             # DB connection
│   │   └── seed.ts              # Sample data seeder
│   ├── services/
│   │   ├── team-members.ts      # Team member CRUD logic
│   │   ├── components.ts        # Component CRUD logic
│   │   ├── ci-tickets.ts        # CI ticket CRUD logic
│   │   ├── assignments.ts       # Assignment CRUD + validation
│   │   ├── bandwidth.ts         # Bandwidth calculation engine
│   │   ├── proficiency.ts       # Proficiency match scoring
│   │   └── feasibility.ts       # Feasibility assessment engine
│   └── validators/
│       ├── team-member.ts       # Zod schemas
│       ├── component.ts
│       ├── ci-ticket.ts
│       ├── assignment.ts
│       └── feasibility.ts
└── types/
    └── index.ts                 # Shared TypeScript types

tests/
├── unit/
│   ├── services/
│   │   ├── bandwidth.test.ts
│   │   ├── proficiency.test.ts
│   │   └── feasibility.test.ts
│   └── validators/
│       └── *.test.ts
├── integration/
│   ├── api/
│   │   ├── team-members.test.ts
│   │   ├── ci-tickets.test.ts
│   │   ├── assignments.test.ts
│   │   ├── dashboard.test.ts
│   │   └── feasibility.test.ts
│   └── setup.ts                 # Test DB setup/teardown
└── e2e/
    ├── team-management.spec.ts
    ├── ticket-workflow.spec.ts
    ├── bandwidth-dashboard.spec.ts
    └── feasibility.spec.ts
```

**Structure Decision**: Next.js full-stack (single project) using
the App Router. API routes colocated under `src/app/api/`, pages
under `src/app/`, shared business logic in `src/lib/services/`.
This eliminates the need for a separate backend project while
keeping clear separation between API, UI, and business logic
layers.

## Complexity Tracking

> No Constitution Check violations. No complexity justifications needed.

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| None | — | — |
