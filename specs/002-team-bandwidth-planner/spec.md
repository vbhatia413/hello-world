# Feature Specification: Team Bandwidth Planner

**Feature Branch**: `002-team-bandwidth-planner`
**Created**: 2026-03-01
**Last Updated**: 2026-03-01
**Status**: Draft
**Input**: User description: "Build an application to determine team member bandwidth based on CI (Comms Initiative) tickets, percentage allocation, component proficiency matching, and availability forecasting"
**Constitution**: Aligned to v1.1.0 (Principles V–VIII)

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Manage Team Members and Skills (Priority: P1)

As a team lead, I want to add and manage my team members along with their technical skills and component proficiencies so that I have an up-to-date roster for assignment decisions.

**Why this priority**: The team roster is the foundational data that all other features depend on. Without team members and their skills defined, no matching or bandwidth calculation is possible.

**Independent Test**: Can be fully tested by adding team members, assigning component proficiencies, editing them, and verifying the roster displays accurate information — independently of any CI tickets or capacity configuration.

**Acceptance Scenarios**:

1. **Given** no team members exist, **When** the lead adds a new team member with name, role, and component proficiencies, **Then** the member appears in the roster with all entered details.
2. **Given** a team member exists, **When** the lead updates their component proficiencies or technical skills, **Then** the changes are saved and reflected immediately.
3. **Given** multiple team members exist, **When** the lead views the roster, **Then** all members are listed with their skills, component proficiencies, and their current CI ticket allocation percentage.
4. **Given** a team member is removed who has active CI ticket assignments, **Then** the system warns the lead and blocks removal until assignments are reassigned or the ticket is adjusted.

---

### User Story 2 - Manage CI Tickets with ROM Sizing (Priority: P1)

As a team lead, I want to create and manage CI tickets with start dates, end dates, required component expertise, and a ROM T-shirt size so that work items are clearly scoped and sized before anyone is assigned to them.

**Why this priority**: CI tickets are the second foundational entity and must carry ROM sizing before entering the assignment pipeline. Without sizing, feasibility and start-date calculations are not possible.

**Independent Test**: Can be fully tested by creating CI tickets with all required fields including ROM size, specifying date ranges, impacted components, and complexity flags, then verifying ticket details display correctly — independently of assignments.

**Acceptance Scenarios**:

1. **Given** the application is open, **When** the lead creates a new CI ticket, **Then** the system requires a title, description, start date, end date, list of impacted components, and a ROM T-shirt size (XS, S, M, ML, L, XL, XXL, XXXL) before saving.
2. **Given** a CI ticket is being created with size XXL or XXXL, **When** the lead attempts to save it, **Then** the system flags it as requiring phase decomposition and prevents assignment until it is broken into smaller phases.
3. **Given** applicable complexity factors exist (multiple services, brand-new component, design/architecture needed, E2E customer testing), **When** the lead creates or edits the ticket, **Then** the system allows these flags to be set and uses them to inform the ROM estimate guidance shown.
4. **Given** a CI ticket exists, **When** the lead edits the ticket's dates or impacted components, **Then** changes are saved and any existing assignments are flagged if they conflict with the updated requirements.
5. **Given** multiple CI tickets exist, **When** the lead views the ticket list, **Then** tickets are displayed with their status, ROM size, date range, impacted components, and assigned members.
6. **Given** a CI ticket exists, **When** the lead marks it as completed, **Then** the allocated team bandwidth for assigned members is released for the period after the completion date.

---

### User Story 3 - Configure Team Capacity Reserve (Priority: P1)

As a team lead, I want to configure a team-level capacity reserve percentage so that a defined portion of total team capacity is always protected for support, ad-hoc, production bugs, and product support tasks.

**Why this priority**: The capacity reserve is a foundational constraint that governs all bandwidth calculations and assignment decisions. Without it configured, no accurate availability figure can be presented.

**Independent Test**: Can be fully tested by setting the reserve percentage and verifying that the dashboard immediately reflects the reduced assignable capacity — independently of any CI ticket assignments.

**Acceptance Scenarios**:

1. **Given** the application is first launched, **When** the lead views team settings, **Then** a default team capacity reserve of 20% is pre-configured and displayed.
2. **Given** the team capacity reserve is set to 20%, **When** the lead views the bandwidth dashboard, **Then** 20% of total team capacity is shown as reserved and the remaining 80% is shown as the maximum assignable pool.
3. **Given** the lead changes the reserve percentage (e.g., from 20% to 25%), **When** the change is saved, **Then** all bandwidth calculations, assignment availability checks, and feasibility assessments immediately reflect the new reserve value.
4. **Given** the reserve is configured, **When** any CI ticket assignment would reduce available team capacity below the reserve threshold, **Then** the system blocks the assignment and explains that the team capacity reserve would be breached.

---

### User Story 4 - Assign Team Members to CI Tickets (Priority: P2)

As a team lead, I want to assign team members to CI tickets with a specific percentage allocation and see component proficiency match scores so that I can make informed assignment decisions within the team's available capacity.

**Why this priority**: Assignment is the core workflow connecting team members to CI tickets. It directly enables bandwidth tracking and proficiency matching, and must respect the team-level reserve.

**Independent Test**: Can be fully tested by assigning a member to a ticket with a percentage, verifying the proficiency match is displayed, confirming remaining team bandwidth is updated, and confirming the reserve is never breached.

**Acceptance Scenarios**:

1. **Given** a CI ticket with impacted components and a team member with component proficiencies, **When** the lead selects the member for assignment, **Then** the system displays a proficiency match score based on component overlap.
2. **Given** the team has a 20% reserve and 5 members (total 500% capacity), **When** the lead assigns a member to a CI ticket at 30% allocation, **Then** the system confirms the assignment only if total CI allocations across the team remain within the 80% assignable pool.
3. **Given** total CI ticket allocations across the team would exceed the assignable pool (100% minus the reserve), **When** the lead attempts to add a further assignment, **Then** the system warns that the team capacity reserve would be breached and blocks the assignment.
4. **Given** an assignment exists, **When** the lead removes or modifies the allocation percentage, **Then** team bandwidth availability is recalculated immediately.

---

### User Story 5 - View Team Bandwidth Dashboard (Priority: P2)

As a team lead, I want to see a dashboard showing total team capacity, the capacity reserve, current CI ticket allocations, and remaining available bandwidth so that I can understand team capacity at a glance.

**Why this priority**: The dashboard is the primary tool for ongoing capacity management and the visual entry point for all planning decisions. It must prominently surface the team-level reserve.

**Independent Test**: Can be fully tested by verifying that the dashboard displays correct reserve, allocated, and available figures across different date ranges and team configurations.

**Acceptance Scenarios**:

1. **Given** the team has a configured reserve and active CI ticket assignments, **When** the lead opens the bandwidth dashboard, **Then** the dashboard displays: total team capacity, reserve % and absolute value, total allocated to CI tickets by name/%, and remaining available capacity.
2. **Given** the team has assignments across different date ranges, **When** the lead selects a specific date range, **Then** only allocations active during that range are reflected in the capacity breakdown.
3. **Given** total CI ticket allocations exceed the assignable capacity (total minus reserve), **When** the dashboard loads, **Then** the over-committed state is visually flagged with clear indication of which tickets are contributing to the overrun.
4. **Given** team members have varying proficiencies, **When** the lead filters the dashboard, **Then** the view can be filtered by component proficiency to see which members are available for specific types of work.

---

### User Story 6 - Determine Feasibility and Earliest Start Date (Priority: P2)

As a team lead, when a new CI ticket arrives, I want the system to calculate the earliest reasonable start date based on the ticket's ROM size, current team capacity, the reserve, and active CI commitments — so I can give stakeholders a reliable, data-driven answer.

**Why this priority**: Answering "when can we start?" is the primary goal of the planner. It depends on all prior stories and directly replaces manual guesswork. Raised to P2 because it is central to the application's value.

**Independent Test**: Can be fully tested by adding a new unassigned CI ticket with a ROM size, triggering feasibility analysis, and verifying the returned start date and capacity breakdown are correct given current assignments and the configured reserve.

**Acceptance Scenarios**:

1. **Given** a new CI ticket with a ROM size and impacted components, **When** the lead requests a feasibility assessment, **Then** the system uses the ROM sizing table to determine required resources and elapsed calendar weeks, and calculates the earliest date those resources are available within the assignable capacity pool.
2. **Given** the required resources are not available within the current assignable pool, **When** the assessment runs, **Then** the system projects the earliest future date when sufficient capacity becomes free and identifies which active CI tickets are blocking earlier availability.
3. **Given** multiple team members qualify based on proficiency match, **When** the assessment runs, **Then** each candidate shows: proficiency match score, current allocation percentage during the ticket's projected date range, and available bandwidth.
4. **Given** no team member has sufficient proficiency match for the ticket's components, **When** the assessment runs, **Then** the system highlights the skill gap and shows the closest partial matches.
5. **Given** the feasibility horizon exceeds 6 months with current commitments, **When** the assessment runs, **Then** the system clearly communicates the capacity gap and the specific active CI tickets contributing to the blockage.

---

### User Story 7 - Scenario Planning: Simulate Pausing CI Tickets (Priority: P3)

As a team lead, I want to simulate pausing one or more active CI tickets and immediately see how that would affect the earliest start date for a new CI ticket, so I can evaluate reprioritization trade-offs before making any real changes.

**Why this priority**: Scenario planning is the decision-support layer on top of feasibility. It depends on feasibility being functional and adds high value for stakeholder conversations, but is not required for basic capacity tracking.

**Independent Test**: Can be fully tested by selecting one or more active CI tickets to pause in a scenario, verifying the freed capacity is recalculated, and confirming the new projected start date updates — without any actual ticket statuses being changed.

**Acceptance Scenarios**:

1. **Given** a feasibility assessment has been run for a new CI ticket, **When** the lead selects one or more active CI tickets to pause in a scenario, **Then** the system recalculates the earliest start date using the freed capacity from the paused tickets.
2. **Given** a scenario is active, **When** the result is displayed, **Then** it clearly shows: which CI tickets are paused, the capacity freed by each, and the new projected start date for the target ticket.
3. **Given** multiple different pause combinations are possible, **When** the lead runs multiple scenarios, **Then** results can be compared side by side to evaluate trade-offs.
4. **Given** a scenario has been run, **When** the lead exits the scenario view, **Then** no actual ticket statuses, assignments, or persisted data have been modified — all scenarios are read-only simulations.

---

### Edge Cases

- What happens when a team member is removed who has active CI ticket assignments? The system MUST warn the lead and block removal until assignments are reassigned or the ticket is adjusted.
- What happens when a CI ticket's date range is shortened and existing assignments fall outside the new range? The system MUST flag affected assignments for review.
- What happens when two CI tickets for the same components need staffing simultaneously? The feasibility assessment MUST show combined capacity impact when multiple tickets compete for the same skill set.
- What happens when the team capacity reserve is increased to a value that makes existing CI ticket assignments breach the reserve? The system MUST flag all assignments that now violate the new reserve threshold and prompt the lead to resolve them.
- What happens when a CI ticket is sized XXL or XXXL and the lead attempts to assign team members to it? The system MUST block assignment until the ticket is decomposed into smaller phases.
- What happens when the feasibility assessment cannot find a start date within 6 months? The system MUST clearly state this and identify the specific active CI tickets responsible for the blockage.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST allow creating, reading, updating, and deleting team member profiles with name, role, and contact information.
- **FR-002**: System MUST allow assigning multiple component proficiencies to each team member with a proficiency level (Expert, Intermediate, Beginner).
- **FR-003**: System MUST provide a configurable team-level capacity reserve (default: 20%) that is deducted from total team capacity before any CI ticket allocations are calculated. This replaces per-member housekeeping allocation.
- **FR-004**: System MUST allow creating, reading, updating, and deleting CI tickets with title, description, start date, end date, status, list of impacted components, ROM T-shirt size, and applicable complexity flags.
- **FR-005**: System MUST require a ROM T-shirt size (XS, S, M, ML, L, XL, XXL, XXXL) on every CI ticket before it can be saved or assigned.
- **FR-006**: System MUST flag CI tickets sized XXL or XXXL as requiring phase decomposition and MUST prevent assignment until the ticket is broken into smaller phases.
- **FR-007**: System MUST allow assigning team members to CI tickets with a specific percentage allocation for the ticket's duration.
- **FR-008**: System MUST calculate available team capacity as: total team capacity minus the configured reserve, minus the sum of all active CI ticket allocations for any given time period.
- **FR-009**: System MUST block any CI ticket assignment that would reduce available capacity below the configured reserve threshold, and MUST explain the reason to the team lead.
- **FR-010**: System MUST compute a proficiency match score when assigning a team member to a CI ticket, based on the overlap between the member's component proficiencies and the ticket's impacted components.
- **FR-011**: System MUST provide a dashboard showing: total team capacity, reserve percentage and absolute value, all active CI ticket allocations by name and percentage, and remaining available capacity — filterable by date range and component proficiency.
- **FR-012**: System MUST visually flag any state where total CI ticket allocations exceed the assignable capacity pool (total minus reserve).
- **FR-013**: System MUST provide a feasibility assessment for a new CI ticket that uses the ROM sizing table to determine required resources and calendar weeks, then calculates and displays the earliest reasonable start date given current team capacity, the reserve, and active assignments.
- **FR-014**: System MUST clearly communicate when feasibility extends beyond a 6-month horizon, identifying which active CI tickets are contributing to the blockage.
- **FR-015**: System MUST allow the team lead to simulate pausing one or more active CI tickets and immediately display the impact on earliest start date for a target ticket, without modifying any actual data.
- **FR-016**: System MUST support side-by-side comparison of multiple pause scenarios.
- **FR-017**: System MUST support filtering and sorting team members by available bandwidth and component proficiency.
- **FR-018**: System MUST persist all data across sessions.

### Key Entities

- **Team Member**: Represents an individual on the team. Key attributes: name, role, contact info, list of component proficiencies (each with a proficiency level: Expert, Intermediate, Beginner).
- **Component**: Represents a technical component or system area the team works on. Key attributes: name, description.
- **CI Ticket**: Represents a Comms Initiative work item. Key attributes: title, description, start date, end date, status, ROM T-shirt size, complexity flags (multiple services, multiple groups, brand-new component, design/architecture needed, E2E customer testing), list of impacted components.
- **Assignment**: Represents the allocation of a team member to a CI ticket. Key attributes: team member reference, CI ticket reference, allocation percentage.
- **Proficiency**: Represents a team member's skill level for a specific component. Key attributes: team member reference, component reference, proficiency level.
- **Capacity Reserve Configuration**: Represents the team-level setting that governs how much capacity is always protected from CI ticket assignment. Key attributes: reserve percentage (default: 20%), last updated timestamp.
- **Scenario**: Represents a read-only simulation of paused CI tickets for feasibility planning. Key attributes: target CI ticket reference, list of paused CI ticket references, calculated freed capacity, projected start date. Not persisted between sessions.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Team lead can add a new team member with full profile and component proficiencies in under 2 minutes.
- **SC-002**: Team lead can create a new CI ticket with all required fields including ROM size in under 2 minutes.
- **SC-003**: Assigning a team member to a CI ticket and seeing the proficiency match score takes under 30 seconds.
- **SC-004**: The bandwidth dashboard accurately reflects current reserve, allocations, and available capacity within 5 seconds of any change.
- **SC-005**: Feasibility assessment for a new CI ticket returns a projected start date within 5 seconds for a team of up to 50 members with up to 200 active CI tickets.
- **SC-006**: Capacity reserve breach warnings appear immediately when an assignment would violate the configured reserve.
- **SC-007**: Scenario planning recalculates and displays a new projected start date within 3 seconds of pausing or unpausing a CI ticket in a simulation.
- **SC-008**: 90% of team leads find the feasibility and scenario planning results accurate and actionable on first use.
- **SC-009**: All data persists correctly across application restarts with zero data loss.

### Assumptions

- The application serves a single team (one team lead managing one group of members). Multi-team support is out of scope.
- Component proficiency levels use a fixed three-tier scale: Expert, Intermediate, Beginner.
- Bandwidth is calculated on a percentage basis where 100% represents one full-time equivalent per team member.
- The team-level capacity reserve is uniform across all time periods (not variable by week or month).
- CI ticket dates define the full allocation period; there is no partial allocation within a ticket's date range.
- ROM sizing follows the SDLC estimating table defined in Constitution Principle VI. The elapsed delivery time ranges from that table are used as the basis for start-date projections.
- Tickets sized XXL or XXXL must be decomposed before entering the assignment pipeline; the spec does not define the decomposition workflow itself.
- The application is used by the team lead; role-based access control for individual team members is out of scope.
- Scenario simulations are session-only and are not saved between sessions.
