#!/usr/bin/env node
// import-allocations.js — imports Team_Allocations_Latest.csv into the bandwidth planner API

const BASE = 'http://localhost:8080/api';

// ── Date helpers ────────────────────────────────────────────────────────────

/** Add N working days to a date string, returning the new date string.
 *  If N=0, returns the same date. Fractional N is ceiled. */
function addWorkingDays(dateStr, n) {
  const days = Math.ceil(n);
  const cur = new Date(dateStr);
  let added = 0;
  while (added < days) {
    cur.setDate(cur.getDate() + 1);
    const d = cur.getDay();
    if (d !== 0 && d !== 6) added++;
  }
  return cur.toISOString().split('T')[0];
}

/** The last calendar day the person is occupied (inclusive).
 *  LOE=1 → same as startDate; LOE=5 → startDate + 4 more working days. */
function lastBusyDay(startDateStr, loe) {
  if (loe <= 0) return startDateStr;
  const extra = Math.ceil(loe) - 1;
  if (extra === 0) return startDateStr;
  return addWorkingDays(startDateStr, extra - 1 + 1); // addWorkingDays adds AFTER the date
}

// Fix: lastBusyDay should count startDate as day 1.
// addWorkingDays(start, N) already returns the date N working days AFTER start.
// So lastBusyDay = addWorkingDays(start, ceil(loe)-1) when loe>=1, or start when loe<1.
function busyUntil(startDateStr, loe) {
  const days = Math.ceil(loe);
  if (days <= 1) return startDateStr;
  return addWorkingDays(startDateStr, days - 1);
}

/** First working day AFTER the lastBusyDay. */
function availableFrom(startDateStr, loe) {
  const last = new Date(busyUntil(startDateStr, loe));
  last.setDate(last.getDate() + 1);
  while (last.getDay() === 0 || last.getDay() === 6) last.setDate(last.getDate() + 1);
  return last.toISOString().split('T')[0];
}

/** Count working days between two date strings, inclusive of both ends. */
function workingDaysBetween(startStr, endStr) {
  let count = 0;
  const cur = new Date(startStr);
  const end = new Date(endStr);
  while (cur <= end) {
    const d = cur.getDay();
    if (d !== 0 && d !== 6) count++;
    cur.setDate(cur.getDate() + 1);
  }
  return count;
}

/** Allocation % = LOE / working days in CI period, capped 1–100. */
function calcAllocation(loe, ciStart, ciEnd) {
  const days = workingDaysBetween(ciStart, ciEnd);
  return Math.min(100, Math.max(1, Math.round((loe / days) * 100)));
}

/** Map total CI LOE (days) to RomSize enum. */
function romSizeFor(totalLoe) {
  if (totalLoe < 10)  return 'XS';
  if (totalLoe < 20)  return 'S';
  if (totalLoe < 40)  return 'M';
  if (totalLoe < 70)  return 'ML';
  if (totalLoe < 120) return 'L';
  if (totalLoe < 190) return 'XL';
  return 'XL'; // avoid XXL/XXXL which require decomposition and block assignments
}

// ── Category rename map ──────────────────────────────────────────────────────
// "New Feature Releases" is renamed to "Product Roadmap" per requirements.
// CI-521 spans multiple categories; the dominant / primary one is chosen.
function mapCategory(raw) {
  return raw === 'New Feature Releases' ? 'Product Roadmap' : raw;
}

// ── Parsed CSV data ──────────────────────────────────────────────────────────
//
// Rules applied:
//  - CI ticket title    : "[CI-Number] CI-Description"
//  - CI description     : CI-Description text only (category is now a separate field)
//  - CI category        : primary category from CSV (renamed per mapCategory); for CIs spanning
//                         multiple categories the dominant one is used
//  - End date           : from Release column where available; else max member LOE from start
//  - Skipped rows       : Developer="NotAssigned", LOE empty or 0
//  - LOE aggregated     : per (member, CI) across all rows

const CI_TICKETS = [
  {
    ciNumber:    'CI-202',
    title:       '[CI-202] TNS to TU Prov Automation',
    description: 'TNS to TU Prov Automation',
    categories:  [mapCategory('New Feature Releases')],
    startDate:   '2026-03-12',
    endDate:     '2026-04-02',   // Release 6.3.0
    members: [
      { name: 'Karthik',   loe: 5  },
      { name: 'Chakravir', loe: 12 },
    ],
  },
  {
    ciNumber:    'CI-522',
    title:       '[CI-522] Java Industry Transition Jakarta 10',
    description: 'Java Industry Transition Jakarta 10',
    categories:  [mapCategory('New Feature Releases')],
    startDate:   '2026-03-12',
    endDate:     '2026-03-31',   // Release 6.2.0
    members: [
      { name: 'Bhanu', loe: 8 },
    ],
  },
  {
    // Spans: New Feature Releases, AWS, AWS Security Fix, Platform Optimization, DAST/SAST/SCA
    // Primary category = AWS (largest LOE block in AWS rows)
    ciNumber:    'CI-521',
    title:       'Q1 - AWS Cost, AWS Security, Prod Bugs, Prod Support, Dev/QA environment maintenance',
    description: 'Q1 Bug fix, small enh, and Prod Support bucket',
    categories:  [mapCategory('New Feature Releases'), 'AWS', 'AWS Security Fix', 'Platform Optimization', 'DAST/SAST/SCA'],
    startDate:   '2026-03-12',
    endDate:     '2026-04-24',   // Release 6.4.0 (outer bound)
    members: [
      { name: 'Kamal',  loe: 6   },
      { name: 'Radha',  loe: 5.5 },   // 1.5 + 3 + 1
      { name: 'Jatin',  loe: 8   },   // 1 + 6 + 0.5 + 0.5
      { name: 'Wim',    loe: 5   },
      { name: 'Vidya',  loe: 11  },   // 2 + 3 + 3 + 3
    ],
  },
  {
    // Spans: New Feature Releases, DAST/SAST/SCA → primary = Product Roadmap
    ciNumber:    'CI-505',
    title:       '[CI-505] Enterprise Level Operators+',
    description: 'Enterprise Level Operators+',
    categories:  [mapCategory('New Feature Releases'), 'DAST/SAST/SCA'],
    startDate:   '2026-03-12',
    endDate:     '2026-04-24',   // Release 6.4.0
    members: [
      { name: 'Vidya',    loe: 3  },
      { name: 'Himanshu', loe: 7  },
      { name: 'Sandhya',  loe: 12 },
    ],
  },
  {
    ciNumber:    'CI-57',
    title:       '[CI-57] Logo Provisioning and Automation',
    description: 'Logo Provisioning and Automation',
    categories:  [mapCategory('New Feature Releases')],
    startDate:   '2026-03-12',
    endDate:     null,           // computed from member LOE
    members: [
      { name: 'Chandler', loe: 2 },
    ],
  },
  {
    ciNumber:    'CI-326',
    title:       '[CI-326] International EBC MVP',
    description: 'International EBC MVP',
    categories:  [mapCategory('New Feature Releases')],
    startDate:   '2026-03-12',
    endDate:     null,           // computed from member LOE
    members: [
      { name: 'Kamal', loe: 5 },
    ],
  },
  {
    ciNumber:    'CI-500',
    title:       'EAA Active Active',
    description: 'EAA Active Active',
    categories:  ['DAST/SAST/SCA'],
    startDate:   '2026-03-12',
    endDate:     null,           // computed from member LOE
    members: [
      { name: 'Radha', loe: 3.5 },
    ],
  },
];

// Fill in computed end dates for CIs without a release date
for (const ci of CI_TICKETS) {
  if (!ci.endDate) {
    const maxLoe = Math.max(...ci.members.map(m => m.loe));
    ci.endDate = busyUntil(ci.startDate, maxLoe);
  }
}

// Derive romSize from total LOE across all members
for (const ci of CI_TICKETS) {
  const totalLoe = ci.members.reduce((s, m) => s + m.loe, 0);
  ci.romSize = romSizeFor(totalLoe);
}

const MEMBERS = [
  { name: 'Karthik',   role: 'Developer',             email: 'karthik@company.com'   },
  { name: 'Chakravir', role: 'Developer',             email: 'chakravir@company.com' },
  { name: 'Bhanu',     role: 'QA Support Developer',  email: 'bhanu@company.com'     },
  { name: 'Kamal',     role: 'QA Support Developer',  email: 'kamal@company.com'     },
  { name: 'Vidya',     role: 'RS CED Developer',      email: 'vidya@company.com'     },
  { name: 'Himanshu',  role: 'Enterprise Developer',  email: 'himanshu@company.com'  },
  { name: 'Sandhya',   role: 'Rest/Batch Developer',  email: 'sandhya@company.com'   },
  { name: 'Radha',     role: 'Developer',             email: 'radha@company.com'     },
  { name: 'Jatin',     role: 'Developer',             email: 'jatin@company.com'     },
  { name: 'Wim',       role: 'Developer',             email: 'wim@company.com'       },
  { name: 'Chandler',  role: 'Developer',             email: 'chandler@company.com'  },
];

// ── Main ─────────────────────────────────────────────────────────────────────

async function main() {
  console.log('=== Team Allocations Import ===\n');

  // 1. Ensure a default component exists
  let comps = await fetch(`${BASE}/components`).then(r => r.json());
  let defaultComp = comps.find(c => c.name === 'Backend API') || comps[0];
  if (!defaultComp) {
    console.log('No components found — creating "Backend API"...');
    const res = await fetch(`${BASE}/components`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Backend API', description: 'Backend API services' }),
    });
    defaultComp = await res.json();
  }
  console.log(`Component: ${defaultComp.name} (${defaultComp.id})\n`);

  // 2. Create team members
  console.log('--- Team Members ---');
  const existing = await fetch(`${BASE}/team-members`).then(r => r.json());
  const memberMap = {};
  for (const m of existing) memberMap[m.name] = m.id;

  for (const m of MEMBERS) {
    if (memberMap[m.name]) {
      console.log(`  SKIP (exists): ${m.name}`);
      continue;
    }
    const res = await fetch(`${BASE}/team-members`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name:          m.name,
        role:          m.role,
        email:         m.email,
        proficiencies: [{ componentId: defaultComp.id, level: 'BEGINNER' }],
      }),
    });
    if (!res.ok) { console.error(`  ERROR ${m.name}: ${await res.text()}`); continue; }
    const created = await res.json();
    memberMap[m.name] = created.id;
    console.log(`  CREATED: ${m.name}  [${m.role}]  (${created.id})`);
  }

  // 3. Create CI tickets + assignments; track per-member availability
  console.log('\n--- CI Tickets ---');
  const memberAvailability = {}; // name → latest busyUntil date string

  for (const ci of CI_TICKETS) {
    const workDays = workingDaysBetween(ci.startDate, ci.endDate);
    const res = await fetch(`${BASE}/ci-tickets`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title:        ci.title,
        description:  ci.description,
        categories:   ci.categories,
        startDate:    ci.startDate,
        endDate:      ci.endDate,
        romSize:      ci.romSize,
        componentIds: [defaultComp.id],
      }),
    });
    if (!res.ok) { console.error(`  ERROR creating ${ci.ciNumber}: ${await res.text()}`); continue; }
    const ticket = await res.json();

    console.log(`\n  ${ci.ciNumber}  "${ci.title}"`);
    console.log(`  ${ci.startDate} → ${ci.endDate}  [${ci.romSize}]  (${workDays} working days)`);

    for (const m of ci.members) {
      const memberId = memberMap[m.name];
      if (!memberId) { console.warn(`    WARN: unknown member "${m.name}", skipping`); continue; }

      const alloc = calcAllocation(m.loe, ci.startDate, ci.endDate);
      const lastDay = busyUntil(ci.startDate, m.loe);
      const freeFrom = availableFrom(ci.startDate, m.loe);

      const aRes = await fetch(`${BASE}/assignments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ teamMemberId: memberId, ciTicketId: ticket.id, allocationPercentage: alloc }),
      });
      if (!aRes.ok) { console.error(`    ERROR assigning ${m.name}: ${await aRes.text()}`); continue; }

      // Track furthest busy date per member
      if (!memberAvailability[m.name] || lastDay > memberAvailability[m.name]) {
        memberAvailability[m.name] = lastDay;
      }

      console.log(`    ${m.name.padEnd(12)}  LOE: ${String(m.loe).padEnd(5)} days  →  ${alloc}% allocated  (busy until ${lastDay})`);
    }
  }

  // 4. Team availability report
  console.log('\n══════════════════════════════════════════════');
  console.log('  TEAM AVAILABILITY REPORT');
  console.log('══════════════════════════════════════════════');
  console.log(`  ${'Name'.padEnd(12)}  ${'Busy Until'.padEnd(12)}  Available From`);
  console.log('  ' + '─'.repeat(44));

  // Include all members, even those with no assignments
  for (const m of MEMBERS) {
    const lastDay = memberAvailability[m.name];
    if (lastDay) {
      const free = availableFrom('2026-03-12', 0); // placeholder
      // Compute availableFrom from lastDay directly
      const d = new Date(lastDay);
      d.setDate(d.getDate() + 1);
      while (d.getDay() === 0 || d.getDay() === 6) d.setDate(d.getDate() + 1);
      const freeDate = d.toISOString().split('T')[0];
      console.log(`  ${m.name.padEnd(12)}  ${lastDay.padEnd(12)}  ${freeDate}`);
    } else {
      console.log(`  ${m.name.padEnd(12)}  ${'—'.padEnd(12)}  Available now`);
    }
  }
  console.log('══════════════════════════════════════════════\n');
  console.log('Import complete.');
}

main().catch(err => { console.error('Fatal:', err.message); process.exit(1); });
