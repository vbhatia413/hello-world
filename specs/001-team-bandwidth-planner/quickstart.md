# Quickstart: Team Bandwidth Planner

**Feature**: 001-team-bandwidth-planner
**Date**: 2026-02-14

## Prerequisites

- Node.js 20+ (LTS)
- npm 10+ (included with Node.js)
- A modern web browser (Chrome, Firefox, Safari, Edge)

## Setup

```bash
# Clone the repository and switch to the feature branch
git clone <repo-url>
cd hello-world
git checkout 001-team-bandwidth-planner

# Install dependencies
npm install

# Initialize the database (creates SQLite file)
npx drizzle-kit push

# Seed sample data (optional, for development)
npm run db:seed

# Start the development server
npm run dev
```

The application will be available at `http://localhost:3000`.

## Verify Installation

1. Open `http://localhost:3000` in your browser.
2. You should see the Team Bandwidth Dashboard.
3. If you ran the seed command, sample team members and
   CI tickets will be pre-populated.

## Core Workflows

### 1. Add a Team Member

1. Navigate to **Team Members** from the main navigation.
2. Click **Add Team Member**.
3. Fill in name, role, email, and housekeeping allocation %.
4. Add component proficiencies by selecting components and
   setting proficiency levels (Expert, Intermediate, Beginner).
5. Click **Save**.

### 2. Create a Component

1. Navigate to **Components** from the main navigation.
2. Click **Add Component**.
3. Enter the component name and optional description.
4. Click **Save**.

### 3. Create a CI Ticket

1. Navigate to **CI Tickets** from the main navigation.
2. Click **New CI Ticket**.
3. Fill in title, description, start date, and end date.
4. Select one or more impacted components.
5. Click **Save**.

### 4. Assign a Team Member to a CI Ticket

1. Open a CI ticket from the ticket list.
2. Click **Assign Team Member**.
3. Select a team member — the system will display their
   proficiency match score for this ticket's components.
4. Enter the allocation percentage.
5. Review any over-allocation warnings.
6. Click **Assign**.

### 5. View Bandwidth Dashboard

1. Navigate to **Dashboard** from the main navigation.
2. Select a date range to view bandwidth allocations.
3. Each team member shows a breakdown:
   - Housekeeping allocation %
   - Per-ticket allocation %
   - Remaining available bandwidth %
4. Over-allocated members are visually flagged.

### 6. Run Feasibility Assessment

1. Navigate to **CI Tickets** and click **New CI Ticket** or
   open an unassigned ticket.
2. Click **Assess Feasibility**.
3. The system analyzes team bandwidth and component proficiency
   to produce:
   - Ranked list of candidate team members
   - Proficiency match scores
   - Available bandwidth per candidate
   - Earliest possible start date
   - Skill gap warnings (if applicable)

## Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage report
npm run test:coverage

# Run E2E tests
npx playwright test
```

## Project Structure

```text
src/
├── app/                  # Next.js App Router pages + API routes
│   ├── api/              # REST API endpoints
│   │   ├── team-members/
│   │   ├── components/
│   │   ├── ci-tickets/
│   │   ├── assignments/
│   │   ├── dashboard/
│   │   └── feasibility/
│   ├── dashboard/        # Dashboard page
│   ├── team-members/     # Team member management pages
│   ├── ci-tickets/       # CI ticket management pages
│   ├── components/       # Component management pages
│   └── layout.tsx        # Root layout
├── components/           # Shared UI components (shadcn/ui)
│   ├── ui/               # Base UI primitives
│   └── features/         # Feature-specific components
├── lib/                  # Shared utilities
│   ├── db/               # Drizzle schema + connection
│   ├── services/         # Business logic
│   │   ├── bandwidth.ts
│   │   ├── proficiency.ts
│   │   └── feasibility.ts
│   └── validators/       # Zod schemas
└── types/                # Shared TypeScript types

tests/
├── unit/                 # Unit tests (services, utilities)
├── integration/          # API endpoint tests
└── e2e/                  # Playwright E2E tests
```

## Environment Variables

```bash
# .env.local (create this file)
DATABASE_URL="file:./dev.db"
```

No external services or API keys required.
