# Technology Stack Research: Team Bandwidth Planner

**Date**: 2026-02-14
**Feature**: 001-team-bandwidth-planner

## 1. Language

**Decision**: TypeScript 5.x

**Rationale**: TypeScript provides compile-time type checking
satisfying the constitution's Code Quality principle (all public
APIs MUST include type annotations). Its web-native ecosystem
enables full-stack code sharing between client and server. Runtime
performance exceeds Python for the <200ms p95 API response target.

**Alternatives Considered**:
- **Python**: Better for data science but slower runtime, optional
  type hints (not enforced), and GIL limits parallelism. Would
  require separate frontend framework.

## 2. Framework

**Decision**: Next.js 14 (App Router)

**Rationale**: Full-stack React framework with built-in API routes
eliminates the need for a separate backend server. Automatic code
splitting, caching, and SSR optimize load times. Largest ecosystem
and community support for long-term maintainability. Single
deployment artifact simplifies operations for a single-team tool.

**Alternatives Considered**:
- **SvelteKit**: ~41% faster benchmarks and smaller bundles, but
  smaller ecosystem, fewer component libraries with WCAG
  compliance, and less enterprise adoption.
- **Django**: Python-based; ruled out with language decision.
  Would also require separate frontend tooling.

## 3. Database

**Decision**: SQLite (via file-based storage)

**Rationale**: The application serves a single team (up to 50
members, 200 active tickets). SQLite handles this scale trivially
with zero configuration, zero maintenance, and exceptional
single-user read/write performance. Backup is a file copy.
Eliminates external database server dependency.

**Alternatives Considered**:
- **PostgreSQL**: Superior for high-concurrency multi-user
  scenarios, but introduces unnecessary operational complexity
  (server setup, connection pooling, maintenance) for a
  single-user application.

## 4. ORM

**Decision**: Drizzle ORM

**Rationale**: Lighter runtime and smaller bundle size than
Prisma, with SQL-first approach giving direct control over query
optimization. First-class SQLite support. Full TypeScript type
safety for query results. Better suited for edge runtimes and
serverless if deployment model evolves.

**Alternatives Considered**:
- **Prisma**: More mature migration tooling and faster
  type-checking during development (generated types vs inferred).
  Heavier runtime. Good alternative if DX is prioritized over
  runtime performance.
- **TypeORM**: Mature but more complex for simple CRUD. Can lose
  type safety in complex queries.

## 5. UI Library

**Decision**: shadcn/ui (built on Radix UI primitives)

**Rationale**: Radix UI primitives provide WCAG 2.2 AA compliance
out-of-the-box with proper ARIA, keyboard navigation, and screen
reader support — directly satisfying the UX Consistency
constitution principle. Copy-paste components give full ownership
and customization without library lock-in. Works seamlessly with
Tailwind CSS.

**Alternatives Considered**:
- **MUI (Material UI)**: Comprehensive with strong accessibility,
  but heavier bundle size and opinionated Material Design
  aesthetic limits customization.
- **Chakra UI**: Good accessibility defaults but less flexibility
  than shadcn/ui for custom designs.

## 6. Testing

**Decision**: Vitest + React Testing Library + Playwright

**Rationale**: Vitest is 2-10x faster than Jest with native ESM
and TypeScript support. Built-in coverage via c8 makes enforcing
the 80% coverage gate straightforward. React Testing Library for
component tests. Playwright for E2E and accessibility testing
(with @axe-core/playwright).

**Alternatives Considered**:
- **Jest**: More mature ecosystem but significantly slower,
  especially in watch mode. Requires additional configuration for
  TypeScript and ESM.

## 7. Additional Tooling

| Tool | Purpose |
|------|---------|
| Tailwind CSS 3.x | Utility-first styling |
| Zod | Runtime schema validation at API boundaries |
| date-fns | Date range calculations for bandwidth |
| ESLint + Prettier | Static analysis and formatting |
| Husky + lint-staged | Pre-commit quality gates |

## Stack Summary

| Category | Choice | Constitution Alignment |
|----------|--------|----------------------|
| Language | TypeScript 5.x | I. Code Quality (type annotations) |
| Framework | Next.js 14 | IV. Performance (<200ms p95) |
| Database | SQLite | IV. Performance (indexed queries) |
| ORM | Drizzle | IV. Performance (lightweight runtime) |
| UI Library | shadcn/ui | III. UX Consistency (WCAG 2.1 AA) |
| Testing | Vitest + RTL + Playwright | II. Testing Standards (80% coverage) |
| Validation | Zod | I. Code Quality (runtime safety) |
