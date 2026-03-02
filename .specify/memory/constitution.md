<!--
  Sync Impact Report
  ==================================================
  Version change: 1.0.0 → 1.1.0
  Modified principles: None (existing principles I–IV unchanged)
  Added sections:
    - Principle V: Team Capacity Reserve
    - Principle VI: ROM-Based CI Ticket Sizing
    - Principle VII: Feasibility and Start Date Determination
    - Principle VIII: Scenario Planning
  Removed sections:
    - Per-member housekeeping allocation model (replaced by team-level reserve in Principle V)
  Templates requiring updates:
    ✅ .specify/templates/plan-template.md — no changes needed
       (Constitution Check section is dynamically populated)
    ✅ .specify/templates/spec-template.md — no changes needed
       (new principles apply to planning/capacity layer, not spec structure)
    ✅ .specify/templates/tasks-template.md — no changes needed
       (task structure unchanged; ROM sizing and capacity are spec/plan concerns)
    ✅ No command files found in .specify/templates/commands/
    ✅ README.md — no constitution references to update
  Follow-up TODOs:
    - specs/002-team-bandwidth-planner/spec.md references per-member housekeeping
      allocation; should be updated to reflect team-level reserve model per Principle V
    - specs/team-bandwidth-copy/spec.md same as above (legacy branch)
  ==================================================
-->

# Hello World Constitution

## Core Principles

### I. Code Quality

- All production code MUST pass static analysis with zero
  warnings before merge.
- Functions MUST have a single, clearly defined responsibility.
  Functions exceeding 40 lines MUST be reviewed for extraction
  opportunities.
- All public APIs MUST include type annotations (or equivalent
  type-safety mechanisms for the chosen language).
- Dead code, unused imports, and commented-out code MUST be
  removed before merge; version control preserves history.
- Naming MUST be descriptive and consistent: variables reveal
  intent, booleans read as predicates (`isValid`, `hasAccess`),
  and abbreviations are avoided unless domain-standard.
- Code duplication across modules MUST be extracted when the
  same logic appears three or more times.

**Rationale**: Readable, maintainable code reduces onboarding
time, prevents defect accumulation, and enables confident
refactoring.

### II. Testing Standards

- Every feature MUST include automated tests that cover the
  acceptance scenarios defined in its specification.
- Unit tests MUST be isolated: no network calls, no file I/O,
  no shared mutable state between test cases.
- Integration tests MUST validate cross-boundary interactions
  (API contracts, database operations, service communication).
- Test names MUST describe the scenario and expected outcome
  (e.g., `test_login_with_expired_token_returns_401`).
- All tests MUST be deterministic: no flaky tests permitted in
  the main branch. A test that fails intermittently MUST be
  quarantined and fixed within one sprint.
- Code coverage MUST NOT drop below the project baseline on any
  pull request. New code MUST achieve a minimum of 80% line
  coverage.

**Rationale**: Comprehensive, reliable tests are the primary
safety net enabling continuous delivery and fearless refactoring.

### III. User Experience Consistency

- All user-facing interfaces MUST follow the project's
  established design patterns and component library.
- Error messages MUST be actionable: state what went wrong,
  why, and what the user can do to resolve it.
- Loading states, empty states, and error states MUST be
  explicitly handled in every user-facing view.
- Navigation patterns MUST be consistent across all features;
  users MUST NOT encounter dead ends or orphaned screens.
- Accessibility requirements MUST be met: all interactive
  elements MUST be keyboard-navigable and screen-reader
  compatible (WCAG 2.1 AA minimum).
- UI text and labels MUST follow the project's voice and tone
  guidelines; user-facing copy MUST be reviewed for clarity.

**Rationale**: Consistent, accessible UX builds user trust,
reduces support burden, and ensures the product is usable by
the widest possible audience.

### IV. Performance Requirements

- Page loads and API responses MUST complete within 200ms at
  the 95th percentile under expected load.
- Client-side JavaScript bundles MUST NOT exceed the project's
  defined size budget. Any increase MUST be justified and
  approved.
- Database queries MUST use appropriate indexes; full table
  scans on tables exceeding 10,000 rows are prohibited without
  explicit justification.
- Memory-intensive operations MUST include resource limits and
  cleanup to prevent leaks.
- Performance-critical paths MUST include instrumentation
  (metrics, traces) to enable monitoring and alerting.
- Performance regressions detected in CI MUST block the merge
  until resolved or explicitly waived with documented
  justification.

**Rationale**: Performance is a feature. Slow software erodes
user trust, increases infrastructure cost, and compounds over
time if not gated proactively.

### V. Team Capacity Reserve

- A configurable percentage of total team capacity (default:
  20%) MUST always be reserved for support, ad-hoc, production
  bug, and product support tasks.
- This reserve applies at the **team level**, not per individual
  member. Per-member housekeeping allocation is replaced by this
  team-level reserve model.
- The reserve percentage MUST be configurable by the team lead
  and MUST be visible at all times on the bandwidth dashboard.
- No CI ticket assignment MUST be permitted if it would reduce
  available team capacity below the configured reserve
  percentage.
- All bandwidth calculations MUST deduct the reserve first,
  before any CI ticket allocation is applied.

**Rationale**: Unplanned work is inevitable. Protecting a
defined slice of capacity prevents CI ticket commitments from
crowding out urgent support and production needs, and provides
a realistic picture of assignable capacity.

### VI. ROM-Based CI Ticket Sizing

- Every CI ticket MUST be assigned a ROM (Rough Order of
  Magnitude) T-shirt size at creation time. Tickets without a
  size MUST NOT proceed to assignment.
- The following SDLC estimating table defines the standard size
  tiers and MUST be used as the basis for resource and calendar
  week estimates:

  | Size  | LOE Range (days) | LOE Weeks  | Typical Elapsed Delivery Time           |
  |-------|-----------------|------------|-----------------------------------------|
  | XS    | 0–10            | ≤2 wks     | 1–3 wks                                 |
  | S     | 10–20           | 2–4 wks    | 3–6 wks                                 |
  | M     | 20–40           | 4–8 wks    | 6–12 wks                                |
  | ML    | 40–70           | 8–14 wks   | Varies – 6 to 12 wks based on resources |
  | L     | 70–120          | 14–24 wks  | Varies – needs design & resource count  |
  | XL    | 120–190         | 24–38 wks  | Varies – needs design & resource count  |
  | XXL   | 190–384         | 38–78 wks  | Must be broken into phases              |
  | XXXL  | 385+            | >78 wks    | Must be broken into phases              |

- The following complexity factors MUST be flagged on the
  ticket when applicable, as they affect LOE and elapsed time:
  - Multiple services or products involved → size toward ML
    or higher; provide LOE per service with integration effort.
  - Multiple groups involved on same service → provide
    per-component LOE with integration testing overhead.
  - Brand-new service or component → assume ML minimum;
    design and architecture work is required.
  - Design and architecture time needed → add 1–4 weeks LOE
    for architecture definition after requirements review.
  - End-to-end customer testing required → elapsed time
    tracked separately and NOT included in LOE.
- Tickets sized XXL or XXXL MUST be flagged for phase
  decomposition and MUST NOT be assigned as a single unit
  until broken into smaller deliverable phases.

**Rationale**: Consistent sizing creates a shared language for
capacity planning, enables the system to reason about resource
needs and calendar impact, and prevents large undefined efforts
from entering the assignment pipeline.

### VII. Feasibility and Start Date Determination

- When a new CI ticket is added, the system MUST calculate and
  display the earliest reasonable start date based on: current
  team capacity, the configured support reserve (Principle V),
  active CI ticket assignments, and the ROM size of the new
  ticket (Principle VI).
- The feasibility calculation MUST account for: the number of
  resources needed (derived from the ROM size and LOE range),
  available bandwidth after the reserve is deducted, and the
  calendar weeks required per the elapsed time guidance.
- The system MUST present a clear, human-readable answer to:
  "Given our current commitments, when can we reasonably start
  this initiative?"
- If no start date is feasible within a reasonable horizon
  (e.g., 6 months), the system MUST clearly communicate the
  capacity gap and indicate which active CI tickets are
  contributing to the blockage.

**Rationale**: The primary goal of the planner is to give team
leads a reliable, data-driven answer to start-date questions —
replacing guesswork and manual spreadsheet calculations.

### VIII: Scenario Planning

- The system MUST allow the team lead to simulate pausing one
  or more active CI tickets and immediately recalculate the
  earliest start date for a new CI ticket under that scenario.
- Scenario results MUST clearly display: which CI tickets are
  paused, the capacity freed by each pause, and the new
  projected start date for the target ticket.
- Scenarios MUST be non-destructive: they are read-only
  simulations and MUST NOT alter actual ticket statuses,
  assignments, or any persisted data.
- Multiple scenarios MUST be comparable side by side so the
  team lead can evaluate trade-offs across different pause
  combinations.

**Rationale**: Real capacity decisions involve trade-offs.
Scenario planning gives team leads a safe environment to
explore "what if we paused X?" questions and communicate
the cost/benefit of reprioritization to stakeholders.

## Development Standards

- All dependencies MUST be pinned to exact versions; upgrades
  MUST be deliberate and tested.
- Security vulnerabilities identified by automated scanning
  MUST be triaged within 48 hours: critical/high severity MUST
  be patched before the next release.
- Secrets and credentials MUST NOT appear in source code or
  version history; environment-based configuration is required.
- All code changes MUST be submitted via pull request with at
  least one approving review from a team member who did not
  author the change.
- Commit messages MUST follow Conventional Commits format
  (e.g., `feat:`, `fix:`, `docs:`, `refactor:`).

## Quality Gates

- **Pre-commit**: Linting, formatting, and type checking MUST
  pass locally before push.
- **CI Pipeline**: The full test suite, static analysis, and
  security scan MUST pass before a pull request is mergeable.
- **Performance Gate**: Automated performance benchmarks (where
  configured) MUST NOT regress beyond defined thresholds.
- **Review Gate**: Pull requests MUST receive at least one
  approval and MUST NOT have unresolved review comments.
- **Post-merge**: Deployment to staging MUST trigger smoke
  tests validating critical user journeys.

## Governance

- This constitution supersedes all other development practices
  and guidelines. In case of conflict, the constitution takes
  precedence.
- Amendments MUST be proposed via pull request with a clear
  rationale for the change. All active contributors MUST be
  notified.
- Every amendment MUST include a version bump following
  semantic versioning: MAJOR for principle removals or
  redefinitions, MINOR for new principles or material
  expansions, PATCH for clarifications and wording fixes.
- Compliance with this constitution MUST be verified during
  code review. Reviewers MUST flag violations explicitly.
- The constitution MUST be reviewed at least once per quarter
  to ensure principles remain relevant and actionable.

**Version**: 1.1.0 | **Ratified**: 2026-02-14 | **Last Amended**: 2026-03-01
