# Tasks: Team Bandwidth Planner

**Input**: Design documents from `/specs/001-team-bandwidth-planner/`
**Prerequisites**: plan.md (required), spec.md (required), research.md, data-model.md, contracts/

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- **Project type**: Next.js full-stack (single project)
- **Source**: `src/` at repository root
- **Tests**: `tests/` at repository root

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization with Next.js, TypeScript, and all dependencies from research.md

- [x] T001 Initialize Next.js 14 project with TypeScript and App Router in project root
- [x] T002 Install runtime dependencies: drizzle-orm, better-sqlite3, @radix-ui/react-*, tailwindcss, zod, date-fns, and class-variance-authority in package.json
- [x] T003 Install dev dependencies: drizzle-kit, vitest, @testing-library/react, @testing-library/jest-dom, playwright, eslint, prettier, husky, lint-staged, and @axe-core/playwright in package.json
- [x] T004 [P] Configure ESLint with TypeScript strict rules and Prettier integration in .eslintrc.json and .prettierrc
- [x] T005 [P] Configure Vitest with React Testing Library and coverage thresholds (80% minimum) in vitest.config.ts
- [x] T006 [P] Configure Tailwind CSS with shadcn/ui preset in tailwind.config.ts and src/app/globals.css
- [x] T007 [P] Set up Husky pre-commit hook with lint-staged for linting and formatting in .husky/pre-commit and package.json
- [x] T008 [P] Configure Drizzle Kit for SQLite migrations in drizzle.config.ts
- [x] T009 Create .env.local with DATABASE_URL and add .env.local to .gitignore

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Database schema, shared types, error handling, navigation shell, and Component entity (shared across US1 and US2)

**CRITICAL**: No user story work can begin until this phase is complete

- [x] T010 Define complete Drizzle schema for all entities (TeamMember, Component, Proficiency, CITicket, CITicketComponent, Assignment) with indexes per data-model.md in src/lib/db/schema.ts
- [x] T011 Set up SQLite database connection singleton in src/lib/db/index.ts
- [x] T012 Run initial database migration to create all tables via drizzle-kit push
- [x] T013 [P] Define shared TypeScript types and enums (ProficiencyLevel, TicketStatus, error response types) in src/types/index.ts
- [x] T014 [P] Create structured API error response utility (VALIDATION_ERROR, NOT_FOUND, CONFLICT) per contracts/api.md error format in src/lib/utils/api-response.ts
- [x] T015 [P] Create Zod validation schema for Component (name required, description optional) in src/lib/validators/component.ts
- [x] T016 Implement Component CRUD service (create, list, getById, update, delete with referential integrity check) in src/lib/services/components.ts
- [x] T017 [P] Implement Component API routes GET (list all) and POST (create) in src/app/api/components/route.ts
- [x] T018 [P] Implement Component API routes GET (by id), PUT (update), DELETE (with conflict check) in src/app/api/components/[id]/route.ts
- [x] T019 Initialize shadcn/ui and install base primitives (Button, Input, Table, Dialog, Select, Badge, Card, Toast) in src/components/ui/
- [x] T020 Create root layout with sidebar navigation linking to Dashboard, Team Members, CI Tickets, and Components in src/app/layout.tsx
- [x] T021 [P] Create home page that redirects to /dashboard in src/app/page.tsx
- [x] T022 Create Component management page with list view, add/edit dialog, and delete confirmation in src/app/components-manage/page.tsx

**Checkpoint**: Foundation ready — database, shared types, error handling, navigation shell, and Component CRUD all operational. User story implementation can now begin.

---

## Phase 3: User Story 1 — Manage Team Members and Skills (Priority: P1) MVP

**Goal**: Team lead can add, view, edit, and delete team members with component proficiencies and housekeeping allocation

**Independent Test**: Add a team member with name, role, email, 20% housekeeping, and proficiencies for 2 components. Edit proficiencies. View the roster and confirm all data displays correctly.

### Implementation for User Story 1

- [x] T023 [P] [US1] Create Zod validation schemas for TeamMember (name, role, email, housekeepingAllocation 0-100) and Proficiency (componentId, level enum) in src/lib/validators/team-member.ts
- [x] T024 [US1] Implement TeamMember service: create with nested proficiencies, list with proficiencies joined, getById, update (including proficiency upsert/remove), delete (block if active assignments exist) in src/lib/services/team-members.ts
- [x] T025 [P] [US1] Implement TeamMember API routes GET (list with optional filters: componentId, sortBy, sortOrder) and POST (create with proficiencies) in src/app/api/team-members/route.ts
- [x] T026 [P] [US1] Implement TeamMember API routes GET (by id with proficiencies), PUT (update with proficiencies), DELETE (with assignment conflict check) in src/app/api/team-members/[id]/route.ts
- [x] T027 [P] [US1] Create proficiency-badge component displaying proficiency level with color coding (Expert=green, Intermediate=yellow, Beginner=gray) in src/components/features/proficiency-badge.tsx
- [x] T028 [US1] Create team member list page with table showing name, role, email, housekeeping %, proficiency badges, and action buttons in src/app/team-members/page.tsx
- [x] T029 [US1] Create add team member form page with fields for name, role, email, housekeeping slider, and dynamic proficiency selection (component dropdown + level) in src/app/team-members/new/page.tsx
- [x] T030 [US1] Create edit team member page pre-populated with existing data, including proficiency add/edit/remove in src/app/team-members/[id]/page.tsx

**Checkpoint**: Team roster is fully functional. Team members can be created, viewed, edited, and deleted with component proficiencies and housekeeping allocation.

---

## Phase 4: User Story 2 — Manage CI Tickets (Priority: P1)

**Goal**: Team lead can create, view, edit, and manage CI tickets with date ranges, impacted components, and status transitions

**Independent Test**: Create a CI ticket with title, dates, and 3 impacted components. Edit dates. Transition status from OPEN → IN_PROGRESS → COMPLETED. Verify ticket list shows all details.

### Implementation for User Story 2

- [x] T031 [P] [US2] Create Zod validation schemas for CITicket (title, startDate, endDate with endDate >= startDate, componentIds non-empty array) and status transition in src/lib/validators/ci-ticket.ts
- [x] T032 [US2] Implement CITicket service: create with component associations, list with components and assignments joined, getById, update (with assignment conflict flagging on date changes), delete (cascade assignments), status transitions per state machine in src/lib/services/ci-tickets.ts
- [x] T033 [P] [US2] Implement CITicket API routes GET (list with filters: status, componentId, date range overlap, sortBy) and POST (create with componentIds) in src/app/api/ci-tickets/route.ts
- [x] T034 [P] [US2] Implement CITicket API routes GET (by id with components + assignments), PUT (update with warnings), DELETE (cascade) in src/app/api/ci-tickets/[id]/route.ts
- [x] T035 [US2] Implement CITicket status transition API route PATCH with state machine validation (OPEN→IN_PROGRESS→COMPLETED, OPEN→CANCELLED, IN_PROGRESS→CANCELLED) in src/app/api/ci-tickets/[id]/status/route.ts
- [x] T036 [US2] Create CI ticket list page with table showing title, status badge, date range, component tags, assigned member count, and action buttons in src/app/ci-tickets/page.tsx
- [x] T037 [US2] Create new CI ticket form page with title, description textarea, date pickers for start/end, and multi-select component chooser in src/app/ci-tickets/new/page.tsx
- [x] T038 [US2] Create CI ticket detail page showing ticket info, impacted components, status transition buttons, and assignment list (empty for now, populated in US3) in src/app/ci-tickets/[id]/page.tsx

**Checkpoint**: CI ticket management is fully functional. Tickets can be created, viewed, edited, status-transitioned, and deleted with impacted components.

---

## Phase 5: User Story 3 — Assign Team Members to CI Tickets (Priority: P2)

**Goal**: Team lead can assign members to tickets with percentage allocation, see proficiency match scores, and receive over-allocation warnings

**Independent Test**: Assign a team member (80% available after 20% housekeeping) to a CI ticket at 30%. Verify proficiency match score displays. Assign to a second ticket at 60%. Verify over-allocation warning appears.

### Implementation for User Story 3

- [x] T039 [P] [US3] Create Zod validation schemas for Assignment (teamMemberId, ciTicketId, allocationPercentage 1-100) in src/lib/validators/assignment.ts
- [x] T040 [P] [US3] Implement proficiency match scoring service: compute weighted score based on component overlap between member proficiencies and ticket components per data-model.md formula in src/lib/services/proficiency.ts
- [x] T041 [US3] Implement bandwidth calculation service: compute available bandwidth for a member in a date range (100 - housekeeping - sum of overlapping assignment allocations) in src/lib/services/bandwidth.ts
- [x] T042 [US3] Implement Assignment service: create (with proficiency score + bandwidth warning), update allocation, delete, validate over-allocation per FR-006/FR-007 in src/lib/services/assignments.ts
- [x] T043 [P] [US3] Implement Assignment API route POST (create with proficiency match score and over-allocation warnings in response) in src/app/api/assignments/route.ts
- [x] T044 [P] [US3] Implement Assignment API routes PUT (update allocation with recalculated warnings) and DELETE in src/app/api/assignments/[id]/route.ts
- [x] T045 [US3] Create allocation-form component with member selector showing proficiency match scores, allocation percentage input, and warning display in src/components/features/allocation-form.tsx
- [x] T046 [US3] Integrate assignment panel into CI ticket detail page: list current assignments with allocation %, add assignment via allocation-form, edit/remove assignments in src/app/ci-tickets/[id]/page.tsx

**Checkpoint**: Assignment workflow is fully functional. Members can be assigned to tickets with proficiency matching, bandwidth tracking, and over-allocation warnings.

---

## Phase 6: User Story 4 — View Team Bandwidth Dashboard (Priority: P2)

**Goal**: Team lead sees an at-a-glance dashboard showing each member's bandwidth breakdown for a selectable date range with over-allocation flags

**Independent Test**: With team members having various assignments, open the dashboard. Select a date range. Verify each member shows housekeeping %, ticket allocations, and available %. Verify over-allocated members are visually flagged.

### Implementation for User Story 4

- [x] T047 [US4] Implement dashboard bandwidth API route GET with date range parameters, sorting, and aggregated bandwidth breakdown per member per contracts/api.md in src/app/api/dashboard/bandwidth/route.ts
- [x] T048 [P] [US4] Create bandwidth-bar component showing stacked horizontal bar (housekeeping + ticket allocations + available) with color coding and over-allocation flag in src/components/features/bandwidth-bar.tsx
- [x] T049 [P] [US4] Create date-range-picker component for selecting dashboard date range in src/components/features/date-range-picker.tsx
- [x] T050 [US4] Create bandwidth dashboard page with date-range-picker, sortable/filterable member list with bandwidth-bars, over-allocation highlighting, and click-through to member details in src/app/dashboard/page.tsx

**Checkpoint**: Dashboard is fully functional. Team lead can view bandwidth allocation for all members across any date range with visual over-allocation indicators.

---

## Phase 7: User Story 5 — Assess New CI Ticket Feasibility (Priority: P3)

**Goal**: Given a new CI ticket's component requirements and date range, the system recommends candidate team members ranked by proficiency match and available bandwidth, with earliest start date projection

**Independent Test**: Create an unassigned CI ticket requiring 2 components. Run feasibility assessment. Verify ranked candidates with match scores, available bandwidth, and earliest start date. Test with no available members to verify earliest-date suggestion.

### Implementation for User Story 5

- [x] T051 [P] [US5] Create Zod validation schemas for feasibility assessment request (componentIds, startDate, endDate, requiredAllocation) in src/lib/validators/feasibility.ts
- [x] T052 [US5] Implement feasibility assessment service: rank candidates by proficiency match + bandwidth, compute earliest start date when no capacity exists, identify skill gaps per FR-010 in src/lib/services/feasibility.ts
- [x] T053 [US5] Implement feasibility API route POST returning ranked candidates, earliest start date, skill gaps, and summary per contracts/api.md in src/app/api/feasibility/route.ts
- [x] T054 [US5] Create feasibility-results component showing ranked candidate cards (match score, bandwidth bar, current allocations), skill gap warnings, and earliest start date callout in src/components/features/feasibility-results.tsx
- [x] T055 [US5] Add feasibility assessment trigger and results panel to CI ticket detail page (for unassigned/new tickets) in src/app/ci-tickets/[id]/page.tsx

**Checkpoint**: Feasibility assessment is fully functional. Team lead can analyze any new CI ticket for team capacity, skill matching, and scheduling.

---

## Phase 8: Polish & Cross-Cutting Concerns

**Purpose**: Quality improvements affecting multiple user stories

- [x] T056 [P] Create database seed script with realistic sample data (5 members, 8 components, 6 CI tickets, 10 assignments) in src/lib/db/seed.ts
- [x] T057 [P] Add loading skeletons, empty states, and error boundaries to all pages (team-members, ci-tickets, dashboard, components-manage)
- [x] T058 [P] Add toast notifications for all CRUD success/error operations across the application
- [x] T059 Verify all database queries use indexes per data-model.md; add missing indexes if needed in src/lib/db/schema.ts
- [x] T060 Accessibility audit: verify keyboard navigation and screen reader compatibility on all interactive elements (WCAG 2.1 AA)
- [x] T061 Run quickstart.md validation: follow the quickstart guide end-to-end on a clean checkout to verify setup instructions

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — can start immediately
- **Foundational (Phase 2)**: Depends on Phase 1 completion — BLOCKS all user stories
- **US1 (Phase 3)**: Depends on Phase 2 — no other story dependencies
- **US2 (Phase 4)**: Depends on Phase 2 — no dependency on US1 (can run in parallel)
- **US3 (Phase 5)**: Depends on Phase 2 — uses TeamMember (US1) and CITicket (US2) entities from schema (defined in Phase 2), but services/UI from US1 and US2 must exist for meaningful assignment
- **US4 (Phase 6)**: Depends on US3 (bandwidth service defined in US3)
- **US5 (Phase 7)**: Depends on US3 (bandwidth + proficiency services defined in US3)
- **Polish (Phase 8)**: Depends on all user stories being complete

### User Story Dependencies

- **US1 (P1)**: Can start after Phase 2 — no dependencies on other stories
- **US2 (P1)**: Can start after Phase 2 — no dependencies on US1 (parallel opportunity)
- **US3 (P2)**: Best after US1 + US2 (needs member and ticket UI for meaningful assignment workflow)
- **US4 (P2)**: After US3 (reuses bandwidth service from US3)
- **US5 (P3)**: After US3 (reuses bandwidth + proficiency services from US3)

### Within Each User Story

- Validators before services (validators are imported by services)
- Services before API routes (routes call services)
- API routes before UI pages (pages call API routes)
- Shared components before pages that use them

### Parallel Opportunities

- Phase 1: T004, T005, T006, T007, T008 can all run in parallel
- Phase 2: T013, T014, T015 can run in parallel; T017, T018 in parallel after T016; T021 independent
- Phase 3 + Phase 4: US1 and US2 can run in parallel (different entities, different files)
- Phase 5: T039, T040 in parallel; T043, T044 in parallel
- Phase 6: T048, T049 in parallel
- Phase 7: T051 independent
- Phase 8: T056, T057, T058 all in parallel

---

## Parallel Example: US1 + US2 (P1 stories)

```text
# After Phase 2 completes, launch US1 and US2 in parallel:

# US1 stream:
Task: T023 "Create Zod validators for TeamMember in src/lib/validators/team-member.ts"
Task: T024 "Implement TeamMember service in src/lib/services/team-members.ts"
Task: T025 + T026 "TeamMember API routes (parallel — different files)"
Task: T027 "proficiency-badge component"
Task: T028 → T029 → T030 "UI pages (sequential — shared layout patterns)"

# US2 stream (simultaneously):
Task: T031 "Create Zod validators for CITicket in src/lib/validators/ci-ticket.ts"
Task: T032 "Implement CITicket service in src/lib/services/ci-tickets.ts"
Task: T033 + T034 "CITicket API routes (parallel — different files)"
Task: T035 "Status transition route"
Task: T036 → T037 → T038 "UI pages (sequential)"
```

---

## Implementation Strategy

### MVP First (US1 + US2)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (CRITICAL — blocks all stories)
3. Complete Phase 3: User Story 1 (Team Members)
4. Complete Phase 4: User Story 2 (CI Tickets) — can run in parallel with US1
5. **STOP and VALIDATE**: Both foundational entities are manageable independently
6. Deploy/demo if ready — team lead can manage members and tickets

### Incremental Delivery

1. Setup + Foundational → Foundation ready
2. US1 + US2 (parallel) → Team roster + CI tickets working → Demo (MVP!)
3. US3 → Assignments with proficiency matching + bandwidth → Demo
4. US4 → Dashboard visualization → Demo
5. US5 → Feasibility assessment → Demo (full feature complete)
6. Polish → Production ready

### Parallel Team Strategy

With multiple developers:

1. Team completes Setup + Foundational together
2. Once Foundational is done:
   - Developer A: US1 (Team Members)
   - Developer B: US2 (CI Tickets)
3. After US1 + US2 complete:
   - Developer A: US3 (Assignments)
   - Developer B: US4 prep (bandwidth-bar, date-range-picker components)
4. After US3:
   - Developer A: US4 (Dashboard — uses US3 bandwidth service)
   - Developer B: US5 (Feasibility — uses US3 proficiency + bandwidth services)
5. Both complete Polish phase together

---

## Notes

- [P] tasks = different files, no dependencies on incomplete tasks
- [Story] label maps task to specific user story for traceability
- Component entity is in Foundational (Phase 2) because both US1 and US2 depend on it
- Database schema (T010) defines ALL entities upfront — individual story phases build services and UI on top
- Bandwidth and proficiency services are introduced in US3 and reused by US4 and US5
- Each user story checkpoint should be independently demoable
- Commit after each task or logical group
