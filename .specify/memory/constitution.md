<!--
  Sync Impact Report
  ==================================================
  Version change: (new) → 1.0.0
  Modified principles: N/A (initial ratification)
  Added sections:
    - Principle I: Code Quality
    - Principle II: Testing Standards
    - Principle III: User Experience Consistency
    - Principle IV: Performance Requirements
    - Development Standards (Section 2)
    - Quality Gates (Section 3)
    - Governance
  Removed sections:
    - Template Principle 5 (user requested 4 principles)
  Templates requiring updates:
    ✅ .specify/templates/plan-template.md — no changes needed
       (Constitution Check section is dynamically populated)
    ✅ .specify/templates/spec-template.md — no changes needed
       (user stories and requirements align with principles)
    ✅ .specify/templates/tasks-template.md — no changes needed
       (test-first pattern and phases align with principles)
    ✅ No command files found in .specify/templates/commands/
    ✅ README.md — no constitution references to update
  Follow-up TODOs: None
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

**Version**: 1.0.0 | **Ratified**: 2026-02-14 | **Last Amended**: 2026-02-14
