---
description: "Task list for Team Bandwidth Planner (002)"
---

# Tasks: Team Bandwidth Planner (002)

**Input**: Design documents from `/specs/002-team-bandwidth-planner/`
**Prerequisites**: plan.md ✅, spec.md ✅, research.md ✅, data-model.md ✅, contracts/api.md ✅, quickstart.md ✅
**Constitution**: Aligned to v1.1.0 (Principles V–VIII)

## Format: `[ID] [P?] [Story?] Description`

- **[P]**: Can run in parallel (different files, no dependencies on incomplete tasks)
- **[Story]**: Which user story this task belongs to (US1–US7)
- Paths are absolute from repo root

---

## Phase 1: Setup (New Enum Types)

**Purpose**: Create new shared enum types that are referenced by entities and services.
These block entity modifications in Phase 2 and must complete first.

- [X] T001 Create `RomSize` enum with SDLC sizing table data (minLoeDays, maxLoeDays, minLoeWeeks, maxLoeWeeks, minElapsedWeeks, maxElapsedWeeks, requiresDecomposition) in `src/main/java/com/bandwidth/planner/entity/enums/RomSize.java`
- [X] T002 [P] Create `ComplexityFlag` enum with values MULTIPLE_SERVICES, MULTIPLE_GROUPS, NEW_COMPONENT, NEEDS_DESIGN_ARCHITECTURE, E2E_CUSTOMER_TESTING in `src/main/java/com/bandwidth/planner/entity/enums/ComplexityFlag.java`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Entity and type changes that ALL user stories depend on. Must be complete
before any user story implementation begins.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete.

- [X] T003 Modify `TeamMember` entity: remove `housekeepingAllocation` field and its getter/setter in `src/main/java/com/bandwidth/planner/entity/TeamMember.java` (depends on T001, T002)
- [X] T004 [P] Modify `CITicket` entity: add `romSize` field (`@Enumerated(EnumType.STRING) @Column(nullable=false) RomSize romSize`) and `complexityFlags` field (`@ElementCollection @CollectionTable @Enumerated(EnumType.STRING) Set<ComplexityFlag> complexityFlags`) with getters/setters in `src/main/java/com/bandwidth/planner/entity/CITicket.java` (depends on T001, T002)
- [X] T005 Create `CapacityReserveConfiguration` entity with fields: `id` (String PK, always "singleton"), `reservePercentage` (int, not null, default 20), `updatedAt` (Instant) with `@PrePersist`/`@PreUpdate` hooks in `src/main/java/com/bandwidth/planner/entity/CapacityReserveConfiguration.java`
- [X] T006 Create `CapacityReserveRepository` extending `JpaRepository<CapacityReserveConfiguration, String>` in `src/main/java/com/bandwidth/planner/repository/CapacityReserveRepository.java` (depends on T005)
- [X] T007 Update `DataSeeder` to seed `CapacityReserveConfiguration` singleton on startup: `findById("singleton").orElseGet(() -> save(new CapacityReserveConfiguration("singleton", 20)))` in `src/main/java/com/bandwidth/planner/config/DataSeeder.java` (depends on T006)
- [X] T008 Update frontend `types/index.ts`: remove `housekeepingAllocation` from `TeamMemberData`, add `RomSize` union type (all 8 values), add `ComplexityFlag` union type (all 5 values), add `romSize` and `complexityFlags` to `CITicketData`, add `CapacityReserveData` interface, update `BandwidthData` to team-level reserve shape (`reserve`, `members`, `totals`), update `MemberBandwidth` to remove `housekeepingAllocation`, add `RomProjection` interface, update `FeasibilityResult` to include `romProjection` and `capacityGap`, add `ScenarioResult` interface in `frontend/src/types/index.ts`

**Checkpoint**: Foundational phase complete — all entity schemas and frontend types are updated.
User story implementation can now begin.

---

## Phase 3: User Story 1 — Manage Team Members and Skills (Priority: P1) 🎯 MVP

**Goal**: Remove per-member housekeeping allocation from all team member CRUD surfaces
(backend DTOs, service, mapper, frontend form and list) while preserving all other
team member management functionality.

**Independent Test**: Add/edit/delete team members and verify no `housekeepingAllocation`
field appears in any request, response, or UI surface.

- [X] T009 [US1] Update `CreateTeamMemberRequest` record: remove `housekeepingAllocation` field and its `@Min`/`@Max` validation in `src/main/java/com/bandwidth/planner/dto/request/CreateTeamMemberRequest.java`
- [X] T010 [P] [US1] Update `UpdateTeamMemberRequest` record: remove `housekeepingAllocation` field in `src/main/java/com/bandwidth/planner/dto/request/UpdateTeamMemberRequest.java`
- [X] T011 [P] [US1] Update `TeamMemberResponse` record/class: remove `housekeepingAllocation` field in `src/main/java/com/bandwidth/planner/dto/response/TeamMemberResponse.java`
- [X] T012 [US1] Update `TeamMemberMapper`: remove all references to `housekeepingAllocation` in mapping methods in `src/main/java/com/bandwidth/planner/mapper/TeamMemberMapper.java` (depends on T009, T010, T011)
- [X] T013 [US1] Update `TeamMemberService`: remove all `setHousekeepingAllocation`/`getHousekeepingAllocation` calls from create/update logic in `src/main/java/com/bandwidth/planner/service/TeamMemberService.java` (depends on T012)
- [X] T014 [P] [US1] Update frontend `api/team-members.ts`: remove `housekeepingAllocation` from create/update request payloads in `frontend/src/api/team-members.ts`
- [X] T015 [P] [US1] Update `TeamMemberFormPage.tsx`: remove housekeeping allocation input field and label in `frontend/src/pages/TeamMemberFormPage.tsx`
- [X] T016 [P] [US1] Update `TeamMembersPage.tsx`: remove housekeeping allocation column from the member list table in `frontend/src/pages/TeamMembersPage.tsx`

**Checkpoint**: User Story 1 complete — team members can be managed with no housekeeping field anywhere.

---

## Phase 4: User Story 2 — Manage CI Tickets with ROM Sizing (Priority: P1)

**Goal**: Make ROM T-shirt size a required field on every CI ticket. Show ROM badge
and complexity flags in the ticket list, form, and detail views. Block creation of
tickets without a size.

**Independent Test**: Create CI tickets with and without `romSize`; verify rejection
without it, acceptance with any valid size, XXL/XXXL flagged with a warning badge,
and complexity flags saved and displayed correctly.

- [X] T017 [US2] Update `CreateCITicketRequest`: add `@NotNull RomSize romSize` and `Set<ComplexityFlag> complexityFlags` (nullable, defaults to empty) in `src/main/java/com/bandwidth/planner/dto/request/CreateCITicketRequest.java`
- [X] T018 [P] [US2] Update `UpdateCITicketRequest`: add `RomSize romSize` and `Set<ComplexityFlag> complexityFlags` fields in `src/main/java/com/bandwidth/planner/dto/request/UpdateCITicketRequest.java`
- [X] T019 [P] [US2] Update `CITicketResponse`: add `romSize` (RomSize), `complexityFlags` (Set<ComplexityFlag>), and `requiresDecomposition` (boolean, derived from romSize) fields in `src/main/java/com/bandwidth/planner/dto/response/CITicketResponse.java`
- [X] T020 [US2] Update `CITicketMapper`: map `romSize`, `complexityFlags`, and compute `requiresDecomposition` from `romSize.isRequiresDecomposition()` in `src/main/java/com/bandwidth/planner/mapper/CITicketMapper.java` (depends on T017, T018, T019)
- [X] T021 [US2] Update `CITicketService`: pass `romSize` and `complexityFlags` through create/update logic using mapper in `src/main/java/com/bandwidth/planner/service/CITicketService.java` (depends on T020)
- [X] T022 [P] [US2] Update frontend `api/ci-tickets.ts`: add `romSize` (RomSize, required) and `complexityFlags` (ComplexityFlag[], optional) to create/update request types and include them in the POST/PUT body in `frontend/src/api/ci-tickets.ts`
- [X] T023 [P] [US2] Create `RomSizeBadge.tsx`: a pill badge component that renders the ROM size string with a color scale (XS/S=green, M/ML=yellow, L/XL=orange, XXL/XXXL=red) and a "⚠ Decomposition Required" label for XXL/XXXL in `frontend/src/components/features/RomSizeBadge.tsx`
- [X] T024 [US2] Update `CITicketFormPage.tsx`: add a required ROM size `<select>` dropdown (options: XS, S, M, ML, L, XL, XXL, XXXL with LOE range shown as hint text) and optional complexity flags checkboxes (one per ComplexityFlag value with human-readable labels) in `frontend/src/pages/CITicketFormPage.tsx`
- [X] T025 [US2] Update `CITicketsPage.tsx`: render `<RomSizeBadge>` in the ticket list row and show a decomposition warning icon for XXL/XXXL tickets in `frontend/src/pages/CITicketsPage.tsx` (depends on T023)
- [X] T026 [P] [US2] Update `CITicketDetailPage.tsx`: display ROM size badge, elapsed delivery estimate from RomSize data, and a list of active complexity flags in `frontend/src/pages/CITicketDetailPage.tsx` (depends on T023)

**Checkpoint**: User Story 2 complete — all CI tickets require a ROM size; XXL/XXXL flagged visually.

---

## Phase 5: User Story 3 — Configure Team Capacity Reserve (Priority: P1)

**Goal**: Expose a GET/PUT REST endpoint for the team capacity reserve percentage.
Create a frontend settings page where the team lead can view and change the reserve.

**Independent Test**: GET returns 20 on fresh boot; PUT to 25 persists and is
returned on next GET; PUT with 0 or 51 returns 400.

- [X] T027 [US3] Create `UpdateCapacityReserveRequest` record with `@NotNull @Min(1) @Max(50) Integer reservePercentage` in `src/main/java/com/bandwidth/planner/dto/request/UpdateCapacityReserveRequest.java`
- [X] T028 [P] [US3] Create `CapacityReserveResponse` record with fields `reservePercentage` (int) and `updatedAt` (String ISO timestamp) in `src/main/java/com/bandwidth/planner/dto/response/CapacityReserveResponse.java`
- [X] T029 [US3] Create `CapacityReserveService` with methods: `getReserve()` → loads singleton row, `updateReserve(int pct)` → validates 1–50, saves, returns response in `src/main/java/com/bandwidth/planner/service/CapacityReserveService.java` (depends on T027, T028, T006)
- [X] T030 [US3] Create `CapacityReserveController` with `@GetMapping("/api/capacity-reserve")` returning current config and `@PutMapping("/api/capacity-reserve")` accepting `UpdateCapacityReserveRequest` body, delegating to `CapacityReserveService` in `src/main/java/com/bandwidth/planner/controller/CapacityReserveController.java` (depends on T029)
- [X] T031 [P] [US3] Create frontend `api/capacity-reserve.ts` with `capacityReserveApi.get()` → GET /api/capacity-reserve and `capacityReserveApi.update(pct)` → PUT /api/capacity-reserve in `frontend/src/api/capacity-reserve.ts`
- [X] T032 [US3] Create `CapacitySettingsPage.tsx`: fetch and display current reserve %, provide an inline numeric input (1–50) with a Save button, show success/error toast on update, display explanation copy ("This % of total team capacity is reserved for support, ad-hoc, and production tasks") in `frontend/src/pages/CapacitySettingsPage.tsx` (depends on T031)
- [X] T033 [US3] Add "Capacity Settings" navigation link to `Layout.tsx` sidebar/nav and register `<Route path="/settings/capacity" element={<CapacitySettingsPage />} />` in the router in `frontend/src/components/Layout.tsx` and `frontend/src/main.tsx` (depends on T032)

**Checkpoint**: User Story 3 complete — reserve is configurable via UI and persists across restarts.

---

## Phase 6: User Story 4 — Assign Team Members to CI Tickets (Priority: P2)

**Goal**: Replace per-member bandwidth formula with the team-level reserve model.
Block assignments that would breach the reserve or target an XXL/XXXL ticket.

**Independent Test**: With a 3-member team and 20% reserve (assignable pool = 240%),
verify the system blocks an assignment that would push total assigned above 240%,
and blocks any assignment to an XXL/XXXL ticket.

- [X] T034 [US4] Refactor `BandwidthService`: inject `CapacityReserveService`; replace `member.getHousekeepingAllocation()` with team-level formula (`assignablePool = memberCount × 100 × (1 - reservePct/100)`); expose `computeAssignablePool()`, `computeTotalAssigned(dateRange)`, and `computeRemainingPool(dateRange)` methods in `src/main/java/com/bandwidth/planner/service/BandwidthService.java` (depends on T029)
- [X] T035 [US4] Update `BandwidthResponse` and its nested records: add top-level `reserve` block (`percentage`, `totalTeamCapacity`, `reservePool`, `assignablePool`), add `totals` block (`totalAssigned`, `remainingPool`, `isOverCommitted`), remove `housekeepingAllocation` from `MemberBandwidth` record in `src/main/java/com/bandwidth/planner/dto/response/BandwidthResponse.java` (depends on T034)
- [X] T036 [US4] Update `AssignmentService`: (1) add XXL/XXXL block — call `ciTicket.getRomSize().isRequiresDecomposition()` and throw `DecompositionRequiredException` if true; (2) add reserve breach check — call `bandwidthService.computeRemainingPool()` and throw `CapacityReserveBreach` if `remaining < newAllocationPercentage`; include `shortfall`, `assignablePool`, `currentlyAssigned` in error detail in `src/main/java/com/bandwidth/planner/service/AssignmentService.java` (depends on T034)
- [X] T037 [US4] Update `DashboardController` to call the updated `BandwidthService.computeDashboard()` and return the new `BandwidthResponse` shape in `src/main/java/com/bandwidth/planner/controller/DashboardController.java` (depends on T035)
- [X] T038 [P] [US4] Update frontend `api/dashboard.ts`: update `BandwidthData` fetch to match new response shape with `reserve`, `members`, and `totals` blocks in `frontend/src/api/dashboard.ts`
- [X] T039 [US4] Update `AllocationForm.tsx`: replace per-member housekeeping display with team-level remaining pool; show a warning banner when the new allocation would breach the reserve, including shortfall amount in `frontend/src/components/features/AllocationForm.tsx` (depends on T038)

**Checkpoint**: User Story 4 complete — assignments respect the team-level reserve; XXL/XXXL are blocked.

---

## Phase 7: User Story 5 — View Team Bandwidth Dashboard (Priority: P2)

**Goal**: Update the dashboard to show a team-level capacity bar (Total | Reserve | Assigned | Available)
and remove all per-member housekeeping references.

**Independent Test**: With known assignments and a 20% reserve on a 4-member team
(total 400%, reserve 80%, assignable 320%), dashboard shows correct numbers and
flags over-commitment when assigned > assignable.

- [X] T040 [P] [US5] Create `CapacityReserveBar.tsx`: a horizontal bar component displaying four labeled segments — Total Team Capacity, Reserve (colored), Assigned to CI Tickets (colored), and Available — accepting `reserve`, `totals`, and `memberCount` props in `frontend/src/components/features/CapacityReserveBar.tsx`
- [X] T041 [US5] Update `DashboardPage.tsx`: replace per-member housekeeping row with `<CapacityReserveBar>` at the top of the page; remove `housekeepingAllocation` from each member's bandwidth breakdown display; add the `totals.isOverCommitted` visual flag (red banner) when team is over-committed; use `totals.remainingPool` as the available figure in `frontend/src/pages/DashboardPage.tsx` (depends on T040)

**Checkpoint**: User Story 5 complete — dashboard shows team-level reserve, no per-member housekeeping.

---

## Phase 8: User Story 6 — Determine Feasibility and Earliest Start Date (Priority: P2)

**Goal**: Upgrade feasibility to use the ROM sizing table for resource/calendar-week
projection and expand the lookahead to 180 days. Communicate clearly when capacity
is unavailable within that horizon.

**Independent Test**: Submit a feasibility request with `romSize: "M"` and verify the
response includes `romProjection` with correct LOE ranges; when fully booked for
7+ months, verify `horizonExceeded: true` and `capacityGap.blockingTickets` lists
the culprits.

- [X] T042 [US6] Update `FeasibilityRequest` record: add `String romSize` (nullable for backwards compatibility) and rename `startDate` to `requestedStartDate` (keep `startDate` as alias for backwards compat) in `src/main/java/com/bandwidth/planner/dto/request/FeasibilityRequest.java`
- [X] T043 [P] [US6] Update `FeasibilityResponse`: add `romProjection` nested record (`size`, `minLoeDays`, `maxLoeDays`, `minElapsedWeeks`, `maxElapsedWeeks`, `requiresDecomposition`) and `capacityGap` nested record (`message`, `blockingTickets` list of `{id, title, allocationImpact, endDate}`); add `horizonExceeded` boolean to `Summary` in `src/main/java/com/bandwidth/planner/dto/response/FeasibilityResponse.java`
- [X] T044 [US6] Refactor `FeasibilityService.assess()`: (1) if `romSize` provided, build `romProjection` from the `RomSize` enum and return 422 if XXL/XXXL; (2) replace 90-day lookahead with 180-day window; (3) switch availability check from per-member to team-level `bandwidthService.computeRemainingPool()`; (4) if no date found after 180 days, set `horizonExceeded=true` and populate `capacityGap.blockingTickets` by identifying active tickets overlapping the window with highest allocation impact in `src/main/java/com/bandwidth/planner/service/FeasibilityService.java` (depends on T042, T043, T034)
- [X] T045 [P] [US6] Update frontend `api/feasibility.ts`: add `romSize?: RomSize` to request type; update `FeasibilityResult` import to use updated types from `types/index.ts` in `frontend/src/api/feasibility.ts`
- [X] T046 [US6] Update `FeasibilityResults.tsx`: add a "ROM Projection" card showing size, LOE day range, and elapsed week range; add a "Capacity Gap" alert section listing blocking tickets when `horizonExceeded` is true; remove hardcoded capacity % assumptions that used per-member housekeeping in `frontend/src/components/features/FeasibilityResults.tsx` (depends on T045)

**Checkpoint**: User Story 6 complete — feasibility is ROM-aware, team-reserve-aware, and 180-day horizon.

---

## Phase 9: User Story 7 — Scenario Planning: Simulate Pausing CI Tickets (Priority: P3)

**Goal**: Add a stateless scenario planning endpoint and a frontend page where the
team lead selects tickets to pause and sees the recalculated earliest start date,
with side-by-side scenario comparison.

**Independent Test**: Call `POST /api/scenarios/feasibility` with `pausedTicketIds`
containing an active ticket; verify the returned earliest start date is earlier than
without pausing; verify the actual ticket's assignments are unchanged afterward.

- [X] T047 [US7] Create `ScenarioFeasibilityRequest` record with fields: `List<String> componentIds`, `String romSize`, `String requestedStartDate`, `List<String> pausedTicketIds` (nullable, defaults to empty list) in `src/main/java/com/bandwidth/planner/dto/request/ScenarioFeasibilityRequest.java`
- [X] T048 [P] [US7] Create `ScenarioResponse` record with fields: `ScenarioSummary scenario` (nested: `List<PausedTicket> pausedTickets`, `int totalFreedCapacity`) and `FeasibilityData feasibility` (reuses `FeasibilityResponse.FeasibilityData`) in `src/main/java/com/bandwidth/planner/dto/response/ScenarioResponse.java`
- [X] T049 [US7] Create `ScenarioService`: accepts `ScenarioFeasibilityRequest`; filters paused ticket IDs out of the assignment overlap queries (pass `excludedTicketIds` to `assignmentRepo.findOverlappingActiveAssignmentsExcluding()`); computes `totalFreedCapacity` as sum of allocations in excluded tickets; delegates to a reusable feasibility computation method shared with `FeasibilityService`; makes NO writes to the database in `src/main/java/com/bandwidth/planner/service/ScenarioService.java` (depends on T047, T048, T034)
- [X] T050 [US7] Add `findOverlappingActiveAssignmentsExcluding(String memberId, LocalDate start, LocalDate end, List<String> excludedTicketIds)` query method to `AssignmentRepository` in `src/main/java/com/bandwidth/planner/repository/AssignmentRepository.java` (depends on T049)
- [X] T051 [US7] Create `ScenarioController` with `@PostMapping("/api/scenarios/feasibility")` accepting `@Valid @RequestBody ScenarioFeasibilityRequest` and delegating to `ScenarioService`; return 422 for XXL/XXXL romSize in `src/main/java/com/bandwidth/planner/controller/ScenarioController.java` (depends on T049)
- [X] T052 [P] [US7] Create frontend `api/scenarios.ts` with `scenarioApi.run(request: ScenarioFeasibilityRequest)` → POST /api/scenarios/feasibility in `frontend/src/api/scenarios.ts`
- [X] T053 [P] [US7] Create `ScenarioComparison.tsx`: accepts an array of `ScenarioResult` objects; renders a side-by-side card grid showing scenario name, which tickets are paused, freed capacity, and projected start date for each scenario in `frontend/src/components/features/ScenarioComparison.tsx`
- [X] T054 [US7] Create `ScenarioPlannerPage.tsx`: (1) ROM size selector and component picker for the target ticket; (2) checklist of active CI tickets to mark as paused; (3) "Run Scenario" button that calls `scenarioApi.run()`; (4) renders `<ScenarioComparison>` with up to 3 saved scenario results side by side; (5) "Clear" button resets without navigating away in `frontend/src/pages/ScenarioPlannerPage.tsx` (depends on T052, T053)
- [X] T055 [US7] Add "Scenario Planner" navigation link to `Layout.tsx` and register `<Route path="/scenarios" element={<ScenarioPlannerPage />} />` in `frontend/src/main.tsx` (depends on T054)

**Checkpoint**: User Story 7 complete — scenario planner is functional and non-destructive.

---

## Phase N: Polish & Cross-Cutting Concerns

**Purpose**: Test coverage, data cleanup, and end-to-end validation.

- [X] T056 Update `BandwidthServiceTest.java` to use team-level reserve formula: update `computeAvailableBandwidth` tests to verify the new `computeRemainingPool` behaviour with a seeded `CapacityReserveConfiguration` in `src/test/java/com/bandwidth/planner/service/BandwidthServiceTest.java`
- [X] T057 [P] Create `CapacityReserveServiceTest.java`: test `getReserve()` returns seeded default (20), `updateReserve(25)` persists and returns 25, `updateReserve(0)` and `updateReserve(51)` throw validation errors in `src/test/java/com/bandwidth/planner/service/CapacityReserveServiceTest.java`
- [X] T058 [P] Create `FeasibilityServiceTest.java`: test ROM projection populated when romSize provided, `horizonExceeded=true` and `capacityGap` populated when team is fully booked past 180 days, 422 returned for XXL/XXXL romSize in `src/test/java/com/bandwidth/planner/service/FeasibilityServiceTest.java`
- [X] T059 [P] Create `ScenarioServiceTest.java`: test that paused ticket allocations are excluded from capacity calculation, `totalFreedCapacity` equals sum of paused ticket allocations, and no `Assignment`/`CITicket` rows are modified after scenario execution in `src/test/java/com/bandwidth/planner/service/ScenarioServiceTest.java`
- [X] T060 [P] Create `AssignmentServiceTest.java`: test that assigning to an XXL/XXXL ticket throws `DecompositionRequiredException`, and that assigning beyond the assignable pool throws capacity reserve breach error with correct `shortfall` in `src/test/java/com/bandwidth/planner/service/AssignmentServiceTest.java`
- [X] T061 Run quickstart.md validation: execute all curl commands in sections 3–8 and verify expected responses; run frontend UI smoke test checklist in `specs/002-team-bandwidth-planner/quickstart.md`
- [X] T062 Run `mvn test` from repo root and fix any regressions; confirm all pre-existing tests in `BandwidthServiceTest`, `ProficiencyServiceTest`, `TicketStatusTest` still pass

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately
- **Foundational (Phase 2)**: Depends on Phase 1 (T001, T002) — **BLOCKS all user stories**
- **US1 (Phase 3)**: Depends on Foundational — can start immediately after T003 (TeamMember entity change)
- **US2 (Phase 4)**: Depends on Foundational — can start immediately after T004 (CITicket entity change)
- **US3 (Phase 5)**: Depends on Foundational — can start immediately after T005, T006, T007 (reserve entity and seeder)
- **US4 (Phase 6)**: Depends on US3 (T029 CapacityReserveService must exist for BandwidthService inject)
- **US5 (Phase 7)**: Depends on US4 (T034, T035 BandwidthService + BandwidthResponse shape)
- **US6 (Phase 8)**: Depends on US4 (T034 team-level BandwidthService)
- **US7 (Phase 9)**: Depends on US6 (T044 FeasibilityService refactor; ScenarioService reuses its logic)
- **Polish (Phase N)**: Depends on all user stories complete

### User Story Dependencies

- **US1 (P1)**: Independent after Foundational
- **US2 (P1)**: Independent after Foundational
- **US3 (P1)**: Independent after Foundational
- **US4 (P2)**: Depends on US3 (needs CapacityReserveService)
- **US5 (P2)**: Depends on US4 (needs updated BandwidthService and BandwidthResponse)
- **US6 (P2)**: Depends on US4 (needs team-level BandwidthService)
- **US7 (P3)**: Depends on US6 (reuses FeasibilityService logic)

### Within Each User Story

- Backend DTOs → Mapper → Service → Controller
- Frontend API client → Components → Page
- Backend must be complete before connecting frontend

### Parallel Opportunities

- T001 and T002 (Phase 1): parallel
- T003 and T004 (Phase 2): parallel (different entities)
- T005, T006, T007, T008 (Phase 2): T005 → T006 → T007; T008 is parallel to all
- US1, US2, US3 (Phase 3/4/5): fully parallel after Foundational
- Within US1: T009, T010, T011 are parallel; T014, T015, T016 are parallel
- Within US2: T017, T018, T019 are parallel; T022, T023 are parallel; T025, T026 are parallel
- Within US3: T027, T028 are parallel; T031 is parallel to T029
- Within US4: T035, T037, T038 are parallel to each other after T034
- Within US6: T042, T043 are parallel; T045 is parallel to T044
- Within US7: T047, T048 are parallel; T052, T053 are parallel; T056–T060 are fully parallel

---

## Parallel Example: US2 Backend

```bash
# Launch in parallel (different files, no dependencies):
Task: "Update CreateCITicketRequest (T017)"
Task: "Update UpdateCITicketRequest (T018)"
Task: "Update CITicketResponse (T019)"

# After T017-T019 complete, these can run in parallel:
Task: "Update CITicketMapper (T020)"

# After T020:
Task: "Update CITicketService (T021)"
```

## Parallel Example: US7 Frontend

```bash
# Launch in parallel after T049:
Task: "Create api/scenarios.ts (T052)"
Task: "Create ScenarioComparison.tsx (T053)"

# After T052 and T053:
Task: "Create ScenarioPlannerPage.tsx (T054)"
Task: "Add nav link (T055)"
```

---

## Implementation Strategy

### MVP First (User Stories 1–3 Only)

1. Complete Phase 1: Setup (T001–T002)
2. Complete Phase 2: Foundational (T003–T008) — **CRITICAL**
3. Complete Phase 3: US1 — Team Members (T009–T016)
4. Complete Phase 4: US2 — CI Tickets with ROM (T017–T026)
5. Complete Phase 5: US3 — Capacity Reserve (T027–T033)
6. **STOP and VALIDATE**: All P1 stories are testable; team members, tickets, and reserve all work

### Incremental Delivery

1. Setup + Foundational → entity schema and types ready
2. US1 + US2 + US3 (parallel) → P1 stories complete → Demo (capacity reserve visible, ROM on tickets)
3. US4 → assignments enforce reserve → Demo (over-commitment blocked)
4. US5 → dashboard shows team-level view → Demo (capacity bar)
5. US6 → ROM-aware feasibility → Demo ("when can we start?")
6. US7 → scenario planning → Demo (pause tickets, compare outcomes)
7. Polish → tests, cleanup, quickstart validation

### Parallel Team Strategy

With multiple developers after Foundational (Phase 2) is done:
- Developer A: US1 + US2 (remove housekeeping, add ROM)
- Developer B: US3 (capacity reserve service + settings page)
- After US3: Developer A: US4 + US5 | Developer B: US6
- After US6: US7 (scenario planning)

---

## Notes

- `[P]` tasks = different files, no blocking dependencies within their phase
- `[Story]` label maps every task to its spec.md user story for traceability
- `ddl-auto=update` handles new columns/tables; old `housekeeping_allocation` column stays harmlessly in dev.db until T062 manual cleanup
- Do NOT write to the database in ScenarioService — all scenario computation is read-only
- Each user story is independently completable and demonstrable after Foundational phase
- Verify quickstart.md curl commands pass before marking T061 complete
