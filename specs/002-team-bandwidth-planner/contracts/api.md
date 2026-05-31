# API Contracts: Team Bandwidth Planner (002)

**Branch**: `002-team-bandwidth-planner` | **Date**: 2026-03-01
**Base URL**: `http://localhost:8080/api`
**Format**: JSON. All dates are ISO-8601 strings (`YYYY-MM-DD`). All timestamps are ISO-8601 UTC.

---

## New Endpoints

### Capacity Reserve

#### GET /api/capacity-reserve
Returns the current team capacity reserve configuration.

**Response 200**
```json
{
  "reservePercentage": 20,
  "updatedAt": "2026-03-01T10:00:00Z"
}
```

---

#### PUT /api/capacity-reserve
Update the team capacity reserve percentage.

**Request body**
```json
{
  "reservePercentage": 25
}
```

**Validation**:
- `reservePercentage` required, integer, 1–50

**Response 200** — same structure as GET response

**Response 400**
```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Reserve percentage must be between 1 and 50",
    "details": [{ "field": "reservePercentage", "message": "must be between 1 and 50" }]
  }
}
```

---

### Scenario Planning

#### POST /api/scenarios/feasibility
Simulate pausing one or more active CI tickets and return a recalculated
feasibility result for a target CI ticket. **Read-only — no data is modified.**

**Request body**
```json
{
  "componentIds": ["comp-uuid-1", "comp-uuid-2"],
  "romSize": "M",
  "requestedStartDate": "2026-04-01",
  "pausedTicketIds": ["ticket-uuid-1", "ticket-uuid-2"]
}
```

**Validation**:
- `componentIds` required, non-empty list
- `romSize` required, must be one of: XS, S, M, ML, L, XL, XXL, XXXL
- `requestedStartDate` required, ISO-8601 date
- `pausedTicketIds` optional, defaults to empty list (equivalent to standard feasibility)

**Response 200**
```json
{
  "scenario": {
    "pausedTickets": [
      {
        "id": "ticket-uuid-1",
        "title": "Platform Migration",
        "freedCapacity": 60
      }
    ],
    "totalFreedCapacity": 60
  },
  "feasibility": {
    "romProjection": {
      "size": "M",
      "minLoeDays": 20,
      "maxLoeDays": 40,
      "minElapsedWeeks": 6,
      "maxElapsedWeeks": 12,
      "requiresDecomposition": false
    },
    "candidates": [
      {
        "teamMember": { "id": "uuid", "name": "Alice", "role": "Engineer" },
        "proficiencyMatchScore": 87.5,
        "availableBandwidth": 40,
        "currentAllocations": [
          {
            "ciTicket": { "id": "uuid", "title": "CRM Upgrade" },
            "allocationPercentage": 60
          }
        ],
        "canTakeFullAllocation": true
      }
    ],
    "earliestStartDate": "2026-04-01",
    "capacityGap": null,
    "skillGaps": [],
    "summary": {
      "totalCandidates": 3,
      "fullMatchCandidates": 2,
      "partialMatchCandidates": 1,
      "hasSkillGaps": false,
      "horizonExceeded": false
    }
  }
}
```

**Response 422** — when romSize is XXL or XXXL
```json
{
  "error": {
    "code": "DECOMPOSITION_REQUIRED",
    "message": "Tickets sized XXL or XXXL must be decomposed into phases before feasibility can be assessed"
  }
}
```

---

## Modified Endpoints

### CI Tickets

#### POST /api/ci-tickets *(modified)*
**New required field**: `romSize`. **New optional field**: `complexityFlags`.

**Request body**
```json
{
  "title": "Platform API Modernization",
  "description": "Migrate legacy APIs to REST",
  "startDate": "2026-04-01",
  "endDate": "2026-06-30",
  "componentIds": ["comp-uuid-1"],
  "romSize": "M",
  "complexityFlags": ["MULTIPLE_GROUPS", "NEEDS_DESIGN_ARCHITECTURE"]
}
```

**Validation**:
- `romSize` required; must be one of: XS, S, M, ML, L, XL, XXL, XXXL
- `complexityFlags` optional; subset of:
  MULTIPLE_SERVICES, MULTIPLE_GROUPS, NEW_COMPONENT,
  NEEDS_DESIGN_ARCHITECTURE, E2E_CUSTOMER_TESTING

**Response 200** — CITicketResponse now includes `romSize` and `complexityFlags`:
```json
{
  "id": "uuid",
  "title": "Platform API Modernization",
  "description": "Migrate legacy APIs to REST",
  "startDate": "2026-04-01",
  "endDate": "2026-06-30",
  "status": "OPEN",
  "romSize": "M",
  "complexityFlags": ["MULTIPLE_GROUPS", "NEEDS_DESIGN_ARCHITECTURE"],
  "components": [{ "id": "uuid", "name": "API Gateway" }],
  "assignments": [],
  "createdAt": "2026-03-01T10:00:00Z",
  "updatedAt": "2026-03-01T10:00:00Z"
}
```

**Response 400** — missing romSize
```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "ROM size is required for all CI tickets",
    "details": [{ "field": "romSize", "message": "must not be null" }]
  }
}
```

---

#### PUT /api/ci-tickets/{id} *(modified)*
Same changes as POST — `romSize` and `complexityFlags` included in update body and response.

---

#### GET /api/ci-tickets *(modified)*
**Response** — all CITicketResponse objects now include `romSize` and `complexityFlags`.

#### GET /api/ci-tickets/{id} *(modified)*
Same response shape as POST.

---

### Assignments

#### POST /api/assignments *(modified — new validation)*
Assignment is now **blocked** if the target CI ticket has `romSize` of XXL or XXXL.

**Response 422** — new error case
```json
{
  "error": {
    "code": "DECOMPOSITION_REQUIRED",
    "message": "Cannot assign team members to an XXL or XXXL ticket until it has been decomposed into phases"
  }
}
```

Assignment is also **blocked** if the new allocation would breach the team capacity reserve:

**Response 422** — reserve breach
```json
{
  "error": {
    "code": "CAPACITY_RESERVE_BREACH",
    "message": "This assignment would reduce available team capacity below the configured 20% reserve",
    "details": {
      "reservePercentage": 20,
      "assignablePool": 400,
      "currentlyAssigned": 360,
      "requestedAllocation": 60,
      "shortfall": 20
    }
  }
}
```

---

### Dashboard

#### GET /api/dashboard *(modified)*
Team-level reserve is now included in the response. Per-member housekeeping fields removed.

**Query params**: `startDate` (required), `endDate` (required)

**Response 200**
```json
{
  "reserve": {
    "percentage": 20,
    "totalTeamCapacity": 500,
    "reservePool": 100,
    "assignablePool": 400
  },
  "members": [
    {
      "teamMember": { "id": "uuid", "name": "Alice", "role": "Engineer" },
      "ticketAllocations": [
        {
          "ciTicket": { "id": "uuid", "title": "CRM Upgrade" },
          "allocationPercentage": 60,
          "startDate": "2026-03-01",
          "endDate": "2026-05-31"
        }
      ],
      "totalAllocated": 60,
      "availableBandwidth": 40,
      "isOverAllocated": false
    }
  ],
  "totals": {
    "totalAssigned": 240,
    "remainingPool": 160,
    "isOverCommitted": false
  },
  "dateRange": { "startDate": "2026-03-01", "endDate": "2026-05-31" }
}
```

---

### Feasibility

#### POST /api/feasibility *(modified)*
New field `romSize` accepted (optional for backwards compatibility; if omitted,
projection section is absent from response).

**Request body**
```json
{
  "componentIds": ["comp-uuid-1"],
  "romSize": "M",
  "requestedStartDate": "2026-04-01"
}
```

**Response 200** — new `romProjection` and `capacityGap` fields added
```json
{
  "data": {
    "romProjection": {
      "size": "M",
      "minLoeDays": 20,
      "maxLoeDays": 40,
      "minElapsedWeeks": 6,
      "maxElapsedWeeks": 12,
      "requiresDecomposition": false
    },
    "candidates": [ ... ],
    "earliestStartDate": "2026-04-15",
    "capacityGap": null,
    "skillGaps": [],
    "summary": {
      "totalCandidates": 4,
      "fullMatchCandidates": 2,
      "partialMatchCandidates": 2,
      "hasSkillGaps": false,
      "horizonExceeded": false
    }
  }
}
```

**`capacityGap`** is populated when no start date is found within 180 days:
```json
"capacityGap": {
  "message": "No capacity available within 6 months",
  "blockingTickets": [
    { "id": "uuid", "title": "Large Migration", "allocationImpact": 120, "endDate": "2026-09-30" }
  ]
}
```

---

### Team Members

#### POST /api/team-members *(modified)*
`housekeepingAllocation` field **removed** from request and response.

**Request body**
```json
{
  "name": "Alice Chen",
  "role": "Senior Engineer",
  "email": "alice@example.com",
  "proficiencies": [
    { "componentId": "comp-uuid", "level": "EXPERT" }
  ]
}
```

**Response 200** — `housekeepingAllocation` removed
```json
{
  "id": "uuid",
  "name": "Alice Chen",
  "role": "Senior Engineer",
  "email": "alice@example.com",
  "proficiencies": [
    { "id": "uuid", "component": { "id": "uuid", "name": "API Gateway" }, "level": "EXPERT" }
  ],
  "createdAt": "2026-03-01T10:00:00Z",
  "updatedAt": "2026-03-01T10:00:00Z"
}
```

#### PUT /api/team-members/{id} *(modified)*
Same changes as POST.

#### GET /api/team-members, GET /api/team-members/{id} *(modified)*
`housekeepingAllocation` removed from response.

---

## ROM Size Reference

| Size  | LOE Days | LOE Weeks  | Elapsed Delivery  | Decomposition Required |
|-------|----------|------------|-------------------|------------------------|
| XS    | 0–10     | ≤2 wks     | 1–3 wks           | No                     |
| S     | 10–20    | 2–4 wks    | 3–6 wks           | No                     |
| M     | 20–40    | 4–8 wks    | 6–12 wks          | No                     |
| ML    | 40–70    | 8–14 wks   | 6–12 wks (varies) | No                     |
| L     | 70–120   | 14–24 wks  | Varies            | No                     |
| XL    | 120–190  | 24–38 wks  | Varies            | No                     |
| XXL   | 190–384  | 38–78 wks  | Must phase        | **Yes**                |
| XXXL  | 385+     | >78 wks    | Must phase        | **Yes**                |

## Complexity Flags Reference

| Flag | Meaning |
|------|---------|
| `MULTIPLE_SERVICES` | Multiple services or products involved |
| `MULTIPLE_GROUPS` | Multiple groups on the same service |
| `NEW_COMPONENT` | Brand-new service or component |
| `NEEDS_DESIGN_ARCHITECTURE` | Design/architecture work required |
| `E2E_CUSTOMER_TESTING` | End-to-end customer testing required (not counted in LOE) |
