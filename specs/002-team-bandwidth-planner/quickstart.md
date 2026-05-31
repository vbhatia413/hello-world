# Quickstart: Team Bandwidth Planner (002)

**Branch**: `002-team-bandwidth-planner` | **Date**: 2026-03-01

This guide validates the implementation end-to-end. Run these steps after
completing all tasks in `tasks.md`.

---

## Prerequisites

- Java 21 installed (`java -version`)
- Node.js 18+ installed (`node -v`)
- Maven available (`mvn -v`) or use the Maven wrapper (`./mvnw`)
- Ports 8080 (backend) and 5173 (frontend) free

---

## 1. Start the Backend

```bash
# From repo root
mvn spring-boot:run
```

On first boot, `DataSeeder` will seed the `CapacityReserveConfiguration`
singleton with `reservePercentage = 20` if it does not already exist.

**Migration note**: The `housekeeping_allocation` column on the `team_member`
table will remain in `dev.db` (Hibernate `ddl-auto=update` does not drop
columns). It is harmless but can be removed manually:
```sql
-- Run in SQLite browser or CLI against dev.db
ALTER TABLE team_member DROP COLUMN housekeeping_allocation;
```

Verify backend health:
```bash
curl http://localhost:8080/api/capacity-reserve
# Expected: {"reservePercentage":20,"updatedAt":"..."}
```

---

## 2. Start the Frontend

```bash
cd frontend
npm install
npm run dev
# → http://localhost:5173
```

---

## 3. Validate Team Capacity Reserve (US3 / Principle V)

```bash
# Check default reserve
curl http://localhost:8080/api/capacity-reserve
# → {"reservePercentage":20,...}

# Update to 25%
curl -X PUT http://localhost:8080/api/capacity-reserve \
  -H "Content-Type: application/json" \
  -d '{"reservePercentage":25}'
# → {"reservePercentage":25,...}

# Verify validation: out of range
curl -X PUT http://localhost:8080/api/capacity-reserve \
  -H "Content-Type: application/json" \
  -d '{"reservePercentage":0}'
# → 400 VALIDATION_ERROR

# Reset to 20
curl -X PUT http://localhost:8080/api/capacity-reserve \
  -H "Content-Type: application/json" \
  -d '{"reservePercentage":20}'
```

---

## 4. Validate ROM Sizing on CI Tickets (US2 / Principle VI)

```bash
# Create a ticket without romSize — must fail
curl -X POST http://localhost:8080/api/ci-tickets \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Test Ticket",
    "startDate": "2026-04-01",
    "endDate": "2026-06-30",
    "componentIds": []
  }'
# → 400 VALIDATION_ERROR (romSize required)

# Create a valid ticket with romSize
curl -X POST http://localhost:8080/api/ci-tickets \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Platform API Modernization",
    "startDate": "2026-04-01",
    "endDate": "2026-06-30",
    "componentIds": [],
    "romSize": "M",
    "complexityFlags": ["MULTIPLE_GROUPS"]
  }'
# → 200 with romSize: "M", complexityFlags: ["MULTIPLE_GROUPS"]
# Save the returned id as TICKET_ID

# Create an XXL ticket and verify assignment is blocked
curl -X POST http://localhost:8080/api/ci-tickets \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Mega Migration",
    "startDate": "2026-04-01",
    "endDate": "2027-06-30",
    "componentIds": [],
    "romSize": "XXL"
  }'
# → 200 — ticket created (save as XXL_TICKET_ID)

# Try to assign a member to the XXL ticket — must fail
curl -X POST http://localhost:8080/api/assignments \
  -H "Content-Type: application/json" \
  -d '{
    "teamMemberId": "<any-member-id>",
    "ciTicketId": "<XXL_TICKET_ID>",
    "allocationPercentage": 50
  }'
# → 422 DECOMPOSITION_REQUIRED
```

---

## 5. Validate Team Capacity Reserve Enforcement (US4 / Principle V)

```bash
# Assumes a 3-member team (total capacity = 300, reserve = 20% = 60, assignable = 240)
# Add enough assignments to consume 200% of the assignable pool, then try one more

# This test is easier to verify via the frontend dashboard.
# Confirm the dashboard shows:
#   Total Team Capacity: 300
#   Reserve (20%): 60
#   Assignable Pool: 240
#   Allocated: [current sum]
#   Remaining: [240 - current sum]
```

---

## 6. Validate Feasibility with ROM (US6 / Principle VII)

```bash
# Run feasibility for an M-sized ticket
# Note: componentIds accepts an empty array; startDate/endDate use standard "startDate"/"endDate" keys
curl -X POST http://localhost:8080/api/feasibility \
  -H "Content-Type: application/json" \
  -d '{
    "componentIds": ["placeholder"],
    "romSize": "M",
    "startDate": "2026-04-01",
    "endDate": "2026-10-01",
    "requiredAllocation": 50
  }'
# → 200 with romProjection: {size:"M", minLoeDays:20, maxLoeDays:40,
#                             minElapsedWeeks:6, maxElapsedWeeks:12, ...}
# → earliestStartDate populated (or capacityGap if insufficient capacity within 180 days)

# Verify 6-month horizon message when capacity is unavailable
# (populate the team with enough assignments to fill the assignable pool,
#  then run feasibility — response should include horizonExceeded: true
#  and capacityGap with blockingTickets)
```

---

## 7. Validate Scenario Planning (US7 / Principle VIII)

```bash
# Get list of active ticket IDs for pausing
curl http://localhost:8080/api/ci-tickets
# Save one active ticket id as PAUSE_ID

# Run scenario: pause one ticket and see impact
curl -X POST http://localhost:8080/api/scenarios/feasibility \
  -H "Content-Type: application/json" \
  -d '{
    "componentIds": ["placeholder"],
    "romSize": "M",
    "requestedStartDate": "2026-04-01",
    "endDate": "2026-10-01",
    "pausedTicketIds": ["<PAUSE_ID>"]
  }'
# → 200 with scenario.pausedTickets, scenario.totalFreedCapacity,
#         and recalculated feasibility.earliestStartDate

# Verify the paused ticket's assignments are NOT permanently removed
curl http://localhost:8080/api/ci-tickets/<PAUSE_ID>
# → ticket and its assignments still exist unchanged
```

---

## 8. UI Smoke Test

Open `http://localhost:5173` and verify:

- [ ] **Capacity Settings page** is accessible from navigation; shows reserve % and allows editing
- [ ] **CI Ticket form** has ROM size dropdown (required) and complexity flags (optional checkboxes)
- [ ] **XXL/XXXL badge** is shown on tickets and assignment button is disabled with explanation
- [ ] **Dashboard** shows team-level capacity bar: Total | Reserve | Assigned | Available
- [ ] **Feasibility page** shows ROM projection card with LOE range and elapsed weeks
- [ ] **Scenario planner** allows selecting tickets to pause and shows comparison of start dates
- [ ] No `housekeepingAllocation` field appears anywhere in the UI

---

## 9. Run Tests

```bash
# From repo root
mvn test
```

All existing tests must pass. New tests must cover:
- `CapacityReserveServiceTest` — get/update, validation boundaries
- `BandwidthServiceTest` — team-level reserve formula (update existing test)
- `FeasibilityServiceTest` — ROM projection, 180-day horizon, capacity gap
- `ScenarioServiceTest` — paused tickets excluded from capacity, no data mutation
- `AssignmentServiceTest` — XXL/XXXL block, reserve breach block
