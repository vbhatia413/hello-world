# Tasks: CI Ticket Category Management

**Input**: Design documents from `/specs/001-ticket-category-crud/`  
**Branch**: `001-ticket-category-crud`  
**Prerequisites**: plan.md ✓, spec.md ✓, data-model.md ✓, contracts/ ✓, research.md ✓, quickstart.md ✓

## Format: `[ID] [P?] [Story?] Description`

- **[P]**: Can run in parallel (different files, no shared dependencies)
- **[Story]**: Which user story this task belongs to (US1, US2, US3)
- Exact file paths are included in every description

## Path Conventions

- Backend root: `src/main/java/com/bandwidth/planner/`
- Frontend root: `frontend/src/`

---

## Phase 1: Setup

**Purpose**: Confirm project is runnable and no compile errors before any changes begin.

- [x] T001 Verify backend compiles cleanly (`mvn compile`) and backend starts without errors on port 8080
- [x] T002 Verify frontend starts cleanly (`cd frontend && npm run dev`) and opens in browser without console errors

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Create the `TicketCategory` entity, DTOs, mapper, and repository. All other phases depend on these artifacts.

**⚠️ CRITICAL**: US1 and US2 cannot begin until this phase is complete.

- [x] T003 Create `TicketCategory` entity in `src/main/java/com/bandwidth/planner/entity/TicketCategory.java` — UUID `id` PK, `name` VARCHAR(100) NOT NULL UNIQUE, `description` VARCHAR(500) nullable; include `@PrePersist` to assign UUID if null
- [x] T004 [P] Create `CreateTicketCategoryRequest.java` in `src/main/java/com/bandwidth/planner/dto/request/` — `name` (@NotBlank, @Size max=100), `description` (@Size max=500, optional)
- [x] T005 [P] Create `UpdateTicketCategoryRequest.java` in `src/main/java/com/bandwidth/planner/dto/request/` — same fields as create request, both validated
- [x] T006 [P] Create `TicketCategoryResponse.java` in `src/main/java/com/bandwidth/planner/dto/response/` — fields: `id` (String), `name` (String), `description` (String nullable)
- [x] T007 Create `TicketCategoryRepository.java` in `src/main/java/com/bandwidth/planner/repository/` — extend `JpaRepository<TicketCategory, String>`; add `Optional<TicketCategory> findByNameIgnoreCase(String name)` and `boolean existsByNameIgnoreCaseAndIdNot(String name, String id)`
- [x] T008 Create `TicketCategoryMapper.java` in `src/main/java/com/bandwidth/planner/mapper/` — static `toResponse(TicketCategory)` returning `TicketCategoryResponse`; handle null input by returning null

**Checkpoint**: `mvn compile` passes. Entity and repository exist — Hibernate will auto-create the `ticket_category` table on next startup.

---

## Phase 3: User Story 1 — Manage Ticket Categories (Priority: P1) 🎯 MVP

**Goal**: A working Categories management page where users can create, view, edit, and delete categories via a dedicated backend API and frontend page.

**Independent Test**: Navigate to `/categories` in the browser. Create a category named "Security". Edit it to "Security & Compliance". Delete it. Verify each action reflects in the list immediately. Verify creating a duplicate name shows an error.

### Backend — Categories CRUD API

- [x] T009 Create `TicketCategoryService.java` in `src/main/java/com/bandwidth/planner/service/` — implement: `findAll()` sorted by name, `findById(String id)` throwing `ResourceNotFoundException`, `create(CreateTicketCategoryRequest)` checking uniqueness (throw `ConflictException` on duplicate), `update(String id, UpdateTicketCategoryRequest)` checking uniqueness excluding self, `delete(String id)` checking no CI tickets reference it (throw `ConflictException` with count in message if in use)
- [x] T010 Add `boolean existsByCategoryId(String categoryId)` query method to `src/main/java/com/bandwidth/planner/repository/CITicketRepository.java` — used by `TicketCategoryService.delete()` to guard deletion
- [x] T011 Create `TicketCategoryController.java` in `src/main/java/com/bandwidth/planner/controller/` — REST endpoints: `GET /api/ticket-categories` (200 list), `GET /api/ticket-categories/{id}` (200/404), `POST /api/ticket-categories` (201/400/409), `PUT /api/ticket-categories/{id}` (200/400/404/409), `DELETE /api/ticket-categories/{id}` (204/404/409)

### Frontend — Categories Management Page

- [x] T012 [P] Create `frontend/src/api/ticket-categories.ts` — typed API client with functions: `list()`, `get(id)`, `create(data)`, `update(id, data)`, `delete(id)` — all calling `/api/ticket-categories`, using existing `apiClient` pattern from `frontend/src/api/client.ts`
- [x] T013 [P] Add `TicketCategory` interface to `frontend/src/types/index.ts` — fields: `id: string`, `name: string`, `description: string | null`
- [x] T014 Create `frontend/src/pages/CategoriesPage.tsx` — full CRUD management page: table listing all categories (columns: Name, Description, Actions), inline "New Category" form/dialog, Edit button opening pre-filled form/dialog, Delete button with confirmation (show conflict error message if 409 returned), loading state while fetching, empty state when no categories exist
- [x] T015 Add `Categories` nav link to `frontend/src/components/Layout.tsx` — insert alongside existing nav items (CI Tickets, Team Members, Components, etc.), pointing to `/categories`
- [x] T016 Register `/categories` route in `frontend/src/main.tsx` — add `<Route path="/categories" element={<CategoriesPage />} />` and import `CategoriesPage`

**Checkpoint**: Categories page is fully functional. Create, edit, delete all work. Conflict errors show properly. Navigate away and back — list persists.

---

## Phase 4: User Story 2 — Category Dropdown on CI Ticket Form (Priority: P2)

**Goal**: Replace the free-form tag-based categories field on CI Ticket create/edit forms with a dropdown that stores the selected category's ID. Existing tickets remain valid with no category selected.

**Independent Test**: Open a CI Ticket create form — verify the Category field is a dropdown populated from the categories list. Select a category, save, view the ticket — category name appears. Edit the ticket — dropdown pre-selects the saved category. Clear the category, save — ticket shows no category.

### Backend — CI Ticket Entity & DTO Changes

- [x] T017 Modify `src/main/java/com/bandwidth/planner/entity/CITicket.java` — remove `@ElementCollection Set<String> categories` field and all associated annotations (`@CollectionTable`, `@Column`, `@OrderColumn`). Add `@ManyToOne(fetch = FetchType.LAZY, optional = true) @JoinColumn(name = "category_id") TicketCategory category` field with getter and setter
- [x] T018 [P] Modify `src/main/java/com/bandwidth/planner/dto/request/CreateCITicketRequest.java` — remove `List<String> categories` field; add `String categoryId` (optional, no validation annotation — null is valid)
- [x] T019 [P] Modify `src/main/java/com/bandwidth/planner/dto/request/UpdateCITicketRequest.java` — same change as T018: remove `List<String> categories`, add `String categoryId`
- [x] T020 Modify `src/main/java/com/bandwidth/planner/dto/response/CITicketResponse.java` — remove `List<String> categories` field; add `TicketCategoryResponse category` (nullable) — this embeds `{id, name}` inline in the response
- [x] T021 Modify `src/main/java/com/bandwidth/planner/mapper/CITicketMapper.java` — update `toResponse()` to map `ticket.getCategory()` to `TicketCategoryMapper.toResponse(ticket.getCategory())` (handles null cleanly); remove old categories list mapping
- [x] T022 Modify `src/main/java/com/bandwidth/planner/service/CITicketService.java` — in `create()`: if `categoryId` is non-null, call `ticketCategoryRepository.findById(categoryId)` (throw `ResourceNotFoundException` if not found), set `ticket.setCategory(category)`; if null, set `ticket.setCategory(null)`. Apply same logic in `update()`. Inject `TicketCategoryRepository` as a dependency.

### Frontend — CI Ticket Form & Display Changes

- [x] T023 Modify `frontend/src/types/index.ts` — in `CITicketData`: remove `categories: string[]`, add `category: TicketCategory | null`; in `CreateCITicketInput` and `UpdateCITicketInput` (or equivalent): remove `categories?: string[]`, add `categoryId?: string | null`
- [x] T024 Modify `frontend/src/api/ci-tickets.ts` — replace `categories?: string[]` with `categoryId?: string | null` in create/update request types; update all references
- [x] T025 Modify `frontend/src/pages/CITicketFormPage.tsx` — replace the tag-based categories input section with a `<select>` dropdown: fetch all categories from `ticketCategoriesApi.list()` on mount, render as `<option value={c.id}>{c.name}</option>` plus a blank "— No category —" option at top; bind selection to `categoryId` state field; pass `categoryId` (or null if blank) in the submit payload
- [x] T026 Modify `frontend/src/pages/CITicketDetailPage.tsx` — replace the tag display and inline-add/remove categories UI with a simple label showing `ticket.category?.name ?? '—'`; remove all category add/remove handlers and state
- [x] T027 Modify `frontend/src/pages/CITicketsPage.tsx` — in the ticket list/table, replace any `categories` string array rendering with a single `ticket.category?.name ?? '—'` display

**Checkpoint**: Full end-to-end flow works. Create ticket with category → view it → category name shown. Edit ticket → dropdown pre-populated. Rename category via Categories page → return to ticket list → new name shown automatically.

---

## Phase 5: User Story 3 — Rename Propagation Verification (Priority: P3)

**Goal**: Confirm that renaming a category automatically updates all associated CI Ticket displays. No new code is required — this is inherent in the FK design — but explicit verification ensures the implementation is correct end-to-end.

**Independent Test**: Assign category "Alpha" to two tickets. Rename "Alpha" to "Beta" via the Categories page. Immediately open both tickets — both display "Beta" without any additional action.

- [x] T028 [US3] Smoke-test rename propagation end-to-end: using the running application, assign the same category to at least two CI Tickets, rename the category via the Categories page, verify both tickets now display the new name in the list and detail views — document results as a comment or in a quick verification note
- [x] T029 [P] [US3] Verify the `GET /api/ci-tickets` and `GET /api/ci-tickets/{id}` responses return the updated category name after a rename by calling the API directly (`curl`) — no stale data from caching

**Checkpoint**: Rename propagation confirmed. All three user stories are fully functional.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Loading states, error states, edge cases, and cleanup across all stories.

- [x] T030 [P] Add loading spinner to `frontend/src/pages/CategoriesPage.tsx` while categories are being fetched, and a clear empty-state message ("No categories yet. Create one to get started.") when the list is empty
- [x] T031 [P] Ensure the Category dropdown in `frontend/src/pages/CITicketFormPage.tsx` shows a loading indicator while categories are being fetched, and a "No categories available — create one first" message if the list is empty
- [x] T032 Review `src/main/java/com/bandwidth/planner/config/DataSeeder.java` — remove any seed data that used the old free-form `categories` string field on CI Tickets; update seeder to use `categoryId` if categories should be seeded, or leave category null on seeded tickets
- [x] T033 Run `mvn compile` and confirm zero warnings/errors; run `cd frontend && npm run dev` and confirm zero TypeScript errors in the browser console

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Setup)**: No dependencies — start immediately
- **Phase 2 (Foundational)**: Depends on Phase 1 — BLOCKS Phase 3 and Phase 4
- **Phase 3 (US1)**: Depends on Phase 2 — can proceed once entity/DTO/repository exist
- **Phase 4 (US2)**: Depends on Phase 2 — can proceed in parallel with Phase 3 once foundation is complete
- **Phase 5 (US3)**: Depends on Phase 3 AND Phase 4 being complete — verification only
- **Phase 6 (Polish)**: Depends on Phase 3 and Phase 4

### User Story Dependencies

- **US1 (P1)**: Depends on Phase 2 only — no dependency on US2 or US3
- **US2 (P2)**: Depends on Phase 2 only — depends on US1 only in that categories must exist to test the dropdown; US1 backend API must be running but no code dependency
- **US3 (P3)**: Depends on US1 + US2 being complete (verification requires both)

### Within Each Phase

- T003 (entity) must complete before T007 (repository) and T010 (CITicket FK change in Phase 4)
- T009 (service) depends on T003, T007, T008 being complete
- T011 (controller) depends on T009 (service)
- T014 (CategoriesPage) depends on T012 (API client) and T013 (types)
- T022 (CITicketService update) depends on T017 (entity change) and T007 (TicketCategoryRepository)
- T025 (form dropdown) depends on T023 (types) and T024 (API client)

### Parallel Opportunities

Within Phase 2: T004, T005, T006 can all run in parallel (different files, no dependencies between them)  
Within Phase 3 backend: T010 is independent of T009/T011 chain  
Within Phase 3 frontend: T012, T013 can run in parallel  
Within Phase 4 backend: T018, T019 can run in parallel with each other  
Within Phase 4 frontend: T023, T024 can run in parallel  

---

## Parallel Execution Examples

### Phase 2 — Launch foundational DTOs together

```
Task: T004 - Create CreateTicketCategoryRequest.java
Task: T005 - Create UpdateTicketCategoryRequest.java
Task: T006 - Create TicketCategoryResponse.java
```
(All different files, no dependencies between them)

### Phase 3 — Launch frontend infrastructure together

```
Task: T012 - Create frontend/src/api/ticket-categories.ts
Task: T013 - Add TicketCategory interface to frontend/src/types/index.ts
```

### Phase 4 — Launch CI Ticket DTO changes together

```
Task: T018 - Modify CreateCITicketRequest.java
Task: T019 - Modify UpdateCITicketRequest.java
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Verify setup
2. Complete Phase 2: Foundational infrastructure
3. Complete Phase 3: US1 — Categories CRUD page
4. **STOP and VALIDATE**: Categories page works end-to-end in browser
5. CI Tickets still work (categories field temporarily removed from form — tickets show no category)

### Incremental Delivery

1. Phase 1 + 2 → Foundation ready (~6 tasks)
2. Phase 3 → Categories CRUD page fully working (MVP!)
3. Phase 4 → CI Ticket form uses category dropdown
4. Phase 5 → Rename propagation verified
5. Phase 6 → Polish and cleanup

### Single-Developer Sequence (Recommended)

```
T001 → T002 → T003 → [T004, T005, T006 in parallel] → T007 → T008
→ T009 → T010 → T011
→ [T012, T013 in parallel] → T014 → T015 → T016
→ T017 → [T018, T019 in parallel] → T020 → T021 → T022
→ [T023, T024 in parallel] → T025 → T026 → T027
→ T028 → T029
→ [T030, T031, T032 in parallel] → T033
```

---

## Notes

- **No test tasks generated**: Tests not requested in the specification. Add `[P] [USx] Integration test for ...` tasks if TDD approach is desired.
- **Schema migration**: Handled automatically by Hibernate `ddl-auto=update`. The `ticket_category` table is created on first startup after T003. The `category_id` column is added to `ci_ticket` on first startup after T017. The orphaned `ci_ticket_category` table is left in place (safe to ignore).
- **Rename propagation (US3)** requires zero new code — it is inherent in the `@ManyToOne` FK design. Phase 5 is verification only.
- Each task touches a single file (or a minimal set) — no two parallel tasks share a file.
- Commit after each phase checkpoint to preserve a working state at each increment.
