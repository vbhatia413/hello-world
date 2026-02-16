# API Contracts: Team Bandwidth Planner

**Date**: 2026-02-14
**Pattern**: REST (Next.js App Router API routes)
**Format**: JSON request/response
**Base Path**: `/api`

## Team Members

### GET /api/team-members

List all team members with proficiencies.

**Response 200**:
```json
{
  "data": [
    {
      "id": "uuid",
      "name": "string",
      "role": "string",
      "email": "string",
      "housekeepingAllocation": 20,
      "proficiencies": [
        {
          "id": "uuid",
          "component": { "id": "uuid", "name": "string" },
          "level": "EXPERT | INTERMEDIATE | BEGINNER"
        }
      ],
      "createdAt": "ISO-8601",
      "updatedAt": "ISO-8601"
    }
  ]
}
```

**Query Parameters**:
- `componentId` (optional): Filter by component proficiency
- `minAvailability` (optional): Filter by minimum available
  bandwidth percentage for a given date range
- `startDate` / `endDate` (optional): Date range for
  availability filter
- `sortBy` (optional): `name | availability | role`
- `sortOrder` (optional): `asc | desc`

### POST /api/team-members

Create a new team member.

**Request Body**:
```json
{
  "name": "string (required)",
  "role": "string (required)",
  "email": "string (required)",
  "housekeepingAllocation": "integer (optional, default 20)",
  "proficiencies": [
    {
      "componentId": "uuid (required)",
      "level": "EXPERT | INTERMEDIATE | BEGINNER (required)"
    }
  ]
}
```

**Response 201**: Created team member object.
**Response 400**: Validation errors.
**Response 409**: Email already exists.

### GET /api/team-members/:id

Get a single team member with proficiencies.

**Response 200**: Team member object.
**Response 404**: Team member not found.

### PUT /api/team-members/:id

Update a team member.

**Request Body**: Same as POST (all fields optional except
at least one must be provided).

**Response 200**: Updated team member object.
**Response 400**: Validation errors.
**Response 404**: Team member not found.
**Response 409**: Email already exists (if changed).

### DELETE /api/team-members/:id

Delete a team member.

**Response 204**: Successfully deleted.
**Response 404**: Team member not found.
**Response 409**: Cannot delete — active assignments exist.
Body includes list of blocking assignments.

## Components

### GET /api/components

List all components.

**Response 200**:
```json
{
  "data": [
    {
      "id": "uuid",
      "name": "string",
      "description": "string | null",
      "createdAt": "ISO-8601"
    }
  ]
}
```

### POST /api/components

Create a new component.

**Request Body**:
```json
{
  "name": "string (required)",
  "description": "string (optional)"
}
```

**Response 201**: Created component object.
**Response 400**: Validation errors.
**Response 409**: Component name already exists.

### PUT /api/components/:id

Update a component.

**Response 200**: Updated component object.
**Response 404**: Component not found.

### DELETE /api/components/:id

Delete a component.

**Response 204**: Successfully deleted.
**Response 404**: Component not found.
**Response 409**: Component is referenced by proficiencies or
tickets. Body includes referencing entities.

## CI Tickets

### GET /api/ci-tickets

List all CI tickets with impacted components and assignments.

**Response 200**:
```json
{
  "data": [
    {
      "id": "uuid",
      "title": "string",
      "description": "string | null",
      "startDate": "YYYY-MM-DD",
      "endDate": "YYYY-MM-DD",
      "status": "OPEN | IN_PROGRESS | COMPLETED | CANCELLED",
      "components": [
        { "id": "uuid", "name": "string" }
      ],
      "assignments": [
        {
          "id": "uuid",
          "teamMember": { "id": "uuid", "name": "string" },
          "allocationPercentage": 30
        }
      ],
      "createdAt": "ISO-8601",
      "updatedAt": "ISO-8601"
    }
  ]
}
```

**Query Parameters**:
- `status` (optional): Filter by status
- `componentId` (optional): Filter by impacted component
- `startDate` / `endDate` (optional): Filter by date overlap
- `sortBy` (optional): `title | startDate | endDate | status`
- `sortOrder` (optional): `asc | desc`

### POST /api/ci-tickets

Create a new CI ticket.

**Request Body**:
```json
{
  "title": "string (required)",
  "description": "string (optional)",
  "startDate": "YYYY-MM-DD (required)",
  "endDate": "YYYY-MM-DD (required)",
  "componentIds": ["uuid (at least one required)"]
}
```

**Response 201**: Created ticket object.
**Response 400**: Validation errors (includes endDate < startDate,
missing components).

### GET /api/ci-tickets/:id

Get a single CI ticket with components and assignments.

**Response 200**: CI ticket object.
**Response 404**: Ticket not found.

### PUT /api/ci-tickets/:id

Update a CI ticket.

**Request Body**: Same as POST (all fields optional).

**Response 200**: Updated ticket object. Includes `warnings`
array if date changes affect existing assignments.
**Response 400**: Validation errors.
**Response 404**: Ticket not found.

### PATCH /api/ci-tickets/:id/status

Update ticket status.

**Request Body**:
```json
{
  "status": "OPEN | IN_PROGRESS | COMPLETED | CANCELLED"
}
```

**Response 200**: Updated ticket object.
**Response 400**: Invalid state transition.
**Response 404**: Ticket not found.

### DELETE /api/ci-tickets/:id

Delete a CI ticket.

**Response 204**: Successfully deleted (cascades assignments).
**Response 404**: Ticket not found.

## Assignments

### POST /api/assignments

Assign a team member to a CI ticket.

**Request Body**:
```json
{
  "teamMemberId": "uuid (required)",
  "ciTicketId": "uuid (required)",
  "allocationPercentage": "integer 1-100 (required)"
}
```

**Response 201**:
```json
{
  "data": {
    "id": "uuid",
    "teamMember": { "id": "uuid", "name": "string" },
    "ciTicket": { "id": "uuid", "title": "string" },
    "allocationPercentage": 30,
    "proficiencyMatchScore": 78.5,
    "createdAt": "ISO-8601"
  },
  "warnings": [
    {
      "type": "OVER_ALLOCATION",
      "message": "string",
      "dateRange": { "start": "YYYY-MM-DD", "end": "YYYY-MM-DD" },
      "totalAllocation": 110
    }
  ]
}
```

**Response 400**: Validation errors.
**Response 404**: Team member or ticket not found.
**Response 409**: Assignment already exists for this
member/ticket pair.

### PUT /api/assignments/:id

Update assignment allocation percentage.

**Request Body**:
```json
{
  "allocationPercentage": "integer 1-100 (required)"
}
```

**Response 200**: Updated assignment with recalculated warnings.
**Response 404**: Assignment not found.

### DELETE /api/assignments/:id

Remove an assignment.

**Response 204**: Successfully deleted.
**Response 404**: Assignment not found.

## Dashboard

### GET /api/dashboard/bandwidth

Get bandwidth breakdown for all team members.

**Query Parameters**:
- `startDate` (required): Start of date range (YYYY-MM-DD)
- `endDate` (required): End of date range (YYYY-MM-DD)
- `sortBy` (optional): `name | available | allocated`
- `sortOrder` (optional): `asc | desc`

**Response 200**:
```json
{
  "data": [
    {
      "teamMember": { "id": "uuid", "name": "string", "role": "string" },
      "housekeepingAllocation": 20,
      "ticketAllocations": [
        {
          "ciTicket": { "id": "uuid", "title": "string" },
          "allocationPercentage": 30,
          "startDate": "YYYY-MM-DD",
          "endDate": "YYYY-MM-DD"
        }
      ],
      "totalAllocated": 50,
      "availableBandwidth": 50,
      "isOverAllocated": false
    }
  ],
  "dateRange": {
    "startDate": "YYYY-MM-DD",
    "endDate": "YYYY-MM-DD"
  }
}
```

## Feasibility Assessment

### POST /api/feasibility

Assess team capacity for a new CI ticket.

**Request Body**:
```json
{
  "componentIds": ["uuid (at least one required)"],
  "startDate": "YYYY-MM-DD (required)",
  "endDate": "YYYY-MM-DD (required)",
  "requiredAllocation": "integer 1-100 (optional, default 100)"
}
```

**Response 200**:
```json
{
  "data": {
    "candidates": [
      {
        "teamMember": { "id": "uuid", "name": "string", "role": "string" },
        "proficiencyMatchScore": 78.5,
        "availableBandwidth": 50,
        "currentAllocations": [
          {
            "ciTicket": { "id": "uuid", "title": "string" },
            "allocationPercentage": 30
          }
        ],
        "canTakeFullAllocation": true
      }
    ],
    "earliestStartDate": "YYYY-MM-DD | null",
    "skillGaps": [
      {
        "component": { "id": "uuid", "name": "string" },
        "closestMatch": {
          "teamMember": { "id": "uuid", "name": "string" },
          "level": "BEGINNER"
        } | null
      }
    ],
    "summary": {
      "totalCandidates": 3,
      "fullMatchCandidates": 1,
      "partialMatchCandidates": 2,
      "hasSkillGaps": false
    }
  }
}
```

**Response 400**: Validation errors.

## Error Response Format

All error responses follow this structure:

```json
{
  "error": {
    "code": "VALIDATION_ERROR | NOT_FOUND | CONFLICT",
    "message": "Human-readable error description",
    "details": [
      {
        "field": "fieldName",
        "message": "Specific validation error"
      }
    ]
  }
}
```
