#!/usr/bin/env node
// import-from-csv.js — Import team allocation data from CSV into the bandwidth planner API
//
// Usage:
//   node import-from-csv.js <path-to-csv> [--dry-run]
//
// Column mapping:
//   CI-Number        → CITicket title prefix + grouping key
//   CI-Description   → CITicket title ("[CI-XXX] description") and description
//   Category         → TicketCategory (dominant per CI group; created if not exists)
//   CI Start Date    → min(CI Start Date) per CI group → CITicket.startDate + Assignment.startDate
//   CI End Date      → not used for ticket end date (informational only)
//   LOE              → summed per (member, CI) → Assignment.endDate = startDate + LOE business days
//                      also drives allocationPercentage = LOE / workingDays(ciStart,ciEnd)
//   DEV Owner(s)     → TeamMember (created if not exists)
//
// Fixed values: romSize = L, component = "ToBeAssigned" (created if missing)

const fs = require('fs');

const BASE = 'http://localhost:8080/api';

// ── CLI ───────────────────────────────────────────────────────────────────────

const args = process.argv.slice(2);
const DRY_RUN = args.includes('--dry-run');
const csvPath = args.find(a => !a.startsWith('--'));

if (!csvPath) {
  console.error('Usage: node import-from-csv.js <path-to-csv> [--dry-run]');
  process.exit(1);
}

// ── Date helpers ──────────────────────────────────────────────────────────────

// M/D/YYYY or M/D/YY → YYYY-MM-DD
function parseDate(str) {
  if (!str || !str.trim()) return null;
  const parts = str.trim().split('/');
  if (parts.length !== 3) return null;
  let [m, d, y] = parts;
  if (y.length === 2) y = '20' + y;
  return `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
}

// Add N working days after dateStr (weekends skipped, no holiday calendar)
function addWorkingDays(dateStr, n) {
  const days = Math.ceil(n);
  if (days <= 0) return dateStr;
  const cur = new Date(dateStr + 'T12:00:00Z');
  let added = 0;
  while (added < days) {
    cur.setUTCDate(cur.getUTCDate() + 1);
    const dow = cur.getUTCDay();
    if (dow !== 0 && dow !== 6) added++;
  }
  return cur.toISOString().split('T')[0];
}

// Last working day occupied when starting on startDate with loe days of work.
// startDate counts as day 1; loe=1 → same day, loe=5 → startDate + 4 working days.
function busyUntil(startDate, loe) {
  const days = Math.ceil(loe);
  if (days <= 1) return startDate;
  return addWorkingDays(startDate, days - 1);
}

// Count working days between two dates, inclusive
function workingDaysBetween(startStr, endStr) {
  let count = 0;
  const cur = new Date(startStr + 'T12:00:00Z');
  const end = new Date(endStr + 'T12:00:00Z');
  while (cur <= end) {
    const dow = cur.getUTCDay();
    if (dow !== 0 && dow !== 6) count++;
    cur.setUTCDate(cur.getUTCDate() + 1);
  }
  return count;
}

// allocation% = LOE / working days in CI period, capped 1–100
function calcAllocation(loe, ciStart, ciEnd) {
  const days = workingDaysBetween(ciStart, ciEnd);
  if (days === 0) return 1;
  return Math.min(100, Math.max(1, Math.round((loe / days) * 100)));
}

// ── CSV parser ────────────────────────────────────────────────────────────────

// Handles quoted fields and double-quote escaping
function parseCsvLine(line) {
  const fields = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') { current += '"'; i++; }
      else inQuotes = !inQuotes;
    } else if (ch === ',' && !inQuotes) {
      fields.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  fields.push(current.trim());
  return fields;
}

function parseCsv(content) {
  const lines = content.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n');
  const headers = parseCsvLine(lines[0]).map(h => h.trim());
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim()) continue;
    const values = parseCsvLine(line);
    if (values.every(v => !v)) continue;
    const row = {};
    headers.forEach((h, idx) => { row[h] = (values[idx] ?? '').trim(); });
    rows.push(row);
  }
  return rows;
}

// ── Row normalisation ─────────────────────────────────────────────────────────

function normaliseRow(row) {
  return {
    category:    (row['Category'] || '').trim(),
    ciEndDate:   parseDate(row['CI End Date']),
    ciNumber:    (row['CI-Number'] || '').trim(),
    description: (row['CI-Description'] || '').trim(),
    devOwner:    (row['DEV Owner(s)'] || '').trim(),
    ciStartDate: parseDate(row['CI Start Date']),
    loe:         parseFloat(row['LOE'] || '0') || 0,
  };
}

// ── Build import plan ─────────────────────────────────────────────────────────

function buildPlan(rows) {
  const ciGroups = {};

  for (const row of rows) {
    if (!row.ciNumber || !row.devOwner || row.loe <= 0) continue;
    if (row.devOwner.toLowerCase() === 'notassigned') continue;
    if (!ciGroups[row.ciNumber]) ciGroups[row.ciNumber] = [];
    ciGroups[row.ciNumber].push(row);
  }

  const ciTickets = [];
  const memberNames = new Set();

  for (const [ciNumber, ciRows] of Object.entries(ciGroups)) {
    // CI start date = min across rows
    const startDates = ciRows.map(r => r.ciStartDate).filter(Boolean).sort();
    const ciStartDate = startDates[0];

    if (!ciStartDate) {
      console.warn(`  WARN: ${ciNumber} missing start date, skipping`);
      continue;
    }

    // Dominant CI-level category (by frequency) — used as the ticket's default category
    const catCounts = {};
    for (const r of ciRows) {
      if (r.category) catCounts[r.category] = (catCounts[r.category] || 0) + 1;
    }
    const dominantCategory = Object.entries(catCounts)
      .sort((a, b) => b[1] - a[1])[0]?.[0] || null;

    // Collect all unique member names
    for (const r of ciRows) memberNames.add(r.devOwner);

    // Deduplicate rows by (member, category): if same member+category appears more than
    // once for the same CI, sum their LOE into a single assignment entry.
    const assignmentKeys = {};
    for (const r of ciRows) {
      const key = `${r.devOwner}||${r.category || ''}`;
      if (!assignmentKeys[key]) {
        assignmentKeys[key] = { name: r.devOwner, category: r.category || null, loe: 0 };
      }
      assignmentKeys[key].loe += r.loe;
    }

    // Each unique (member, category) pair becomes its own assignment
    const rawAssignments = Object.values(assignmentKeys).map(a => ({
      name:                a.name,
      loe:                 a.loe,
      category:            a.category,
      assignmentStartDate: ciStartDate,
      assignmentEndDate:   addWorkingDays(ciStartDate, a.loe),
    }));

    // CI end date = longest pole across ALL individual assignment end dates
    const ciEndDate = rawAssignments.reduce(
      (max, m) => m.assignmentEndDate > max ? m.assignmentEndDate : max,
      ciStartDate
    );

    // Calculate allocation % per assignment based on CI window
    const members = rawAssignments.map(m => ({
      ...m,
      allocationPct: calcAllocation(m.loe, ciStartDate, ciEndDate),
    }));

    ciTickets.push({
      ciNumber,
      title:       `[${ciNumber}] ${ciRows[0].description}`,
      description: ciRows[0].description,
      startDate:   ciStartDate,
      endDate:     ciEndDate,
      romSize:     'L',
      category:    dominantCategory,
      members,
      _rowCount:   ciRows.length,
    });
  }

  return { ciTickets, memberNames: [...memberNames] };
}

// ── API helpers ───────────────────────────────────────────────────────────────

async function get(path) {
  const res = await fetch(`${BASE}${path}`);
  if (!res.ok) throw new Error(`GET ${path} → ${res.status}: ${await res.text()}`);
  return res.json();
}

async function post(path, body) {
  const res = await fetch(`${BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const text = await res.text();
    let msg = text;
    try { msg = JSON.parse(text)?.error?.message || text; } catch {}
    throw new Error(msg);
  }
  return res.json();
}

async function del(path) {
  const res = await fetch(`${BASE}${path}`, { method: 'DELETE' });
  if (!res.ok && res.status !== 404) {
    throw new Error(`DELETE ${path} → ${res.status}`);
  }
}

async function put(path, body) {
  const res = await fetch(`${BASE}${path}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`PUT ${path} → ${res.status}: ${await res.text()}`);
  return res.json();
}

// ── Main ──────────────────────────────────────────────────────────────────────

async function main() {
  const mode = DRY_RUN ? ' [DRY RUN — no API calls]' : '';
  console.log(`\n${'═'.repeat(56)}`);
  console.log(`  CSV Import${mode}`);
  console.log(`${'═'.repeat(56)}`);
  console.log(`  File: ${csvPath}\n`);

  const content = fs.readFileSync(csvPath, 'utf-8');
  const rawRows = parseCsv(content).map(normaliseRow);
  const validRows = rawRows.filter(r => r.ciNumber && r.devOwner && r.loe > 0);
  const { ciTickets, memberNames } = buildPlan(validRows);

  // ── Print plan ────────────────────────────────────────────────────────────
  console.log(`Parsed ${validRows.length} rows → ${ciTickets.length} CI tickets, ${memberNames.length} unique members\n`);

  let totalAssignments = 0;
  for (const ci of ciTickets) {
    const wd = workingDaysBetween(ci.startDate, ci.endDate);
    const rowCount = ci._rowCount;
    console.log(`  ${ci.ciNumber.padEnd(8)}  [${ci.romSize}]  ${ci.startDate} → ${ci.endDate}  (${wd}wd)  Category: ${ci.category}  [${rowCount} CSV row${rowCount !== 1 ? 's' : ''} → ${ci.members.length} assignment${ci.members.length !== 1 ? 's' : ''}]`);
    console.log(`           "${ci.title}"`);
    for (const m of ci.members) {
      console.log(`    → ${m.name.padEnd(12)} LOE ${String(m.loe).padEnd(5)}d  alloc ${String(m.allocationPct).padStart(3)}%  assign ${m.assignmentStartDate} → ${m.assignmentEndDate}  cat: ${m.category || 'none'}`);
      totalAssignments++;
    }
    console.log();
  }
  console.log(`Total: ${ciTickets.length} CI tickets, ${totalAssignments} assignments from ${validRows.length} CSV rows\n`);

  if (DRY_RUN) {
    console.log('Dry run complete — no data written.\n');
    return;
  }

  // ── 1. ToBeAssigned component ─────────────────────────────────────────────
  console.log('--- Component ---');
  const comps = await get('/components');
  let component = comps.find(c => c.name === 'ToBeAssigned');
  if (!component) {
    component = await post('/components', {
      name: 'ToBeAssigned',
      description: 'Placeholder component — assign once work is scoped',
    });
    console.log(`  CREATED  ToBeAssigned (${component.id})`);
  } else {
    console.log(`  EXISTS   ToBeAssigned (${component.id})`);
  }

  // ── 2. Categories ─────────────────────────────────────────────────────────
  console.log('\n--- Categories ---');
  const existingCats = await get('/ticket-categories');
  const categoryMap = Object.fromEntries(existingCats.map(c => [c.name, c.id]));

  const neededCats = [...new Set(validRows.map(r => r.category).filter(Boolean))];
  for (const name of neededCats) {
    if (categoryMap[name]) {
      console.log(`  EXISTS   ${name}`);
    } else {
      const created = await post('/ticket-categories', { name });
      categoryMap[name] = created.id;
      console.log(`  CREATED  ${name} (${created.id})`);
    }
  }

  // ── 3. Team members ───────────────────────────────────────────────────────
  console.log('\n--- Team Members ---');
  const existingMembers = await get('/team-members');
  const memberMap = Object.fromEntries(existingMembers.map(m => [m.name, m.id]));

  for (const name of memberNames) {
    if (memberMap[name]) {
      console.log(`  EXISTS   ${name}`);
    } else {
      const email = `${name.toLowerCase().replace(/\s+/g, '.')}@company.com`;
      const created = await post('/team-members', {
        name,
        role: 'Developer',
        email,
        proficiencies: [{ componentId: component.id, level: 'BEGINNER' }],
      });
      memberMap[name] = created.id;
      console.log(`  CREATED  ${name} (${created.id})`);
    }
  }

  // ── 4. CI tickets + assignments ───────────────────────────────────────────
  console.log('\n--- CI Tickets & Assignments ---');

  // Build lookup: ciNumber+startDate → existing ticket object
  const existingTickets = await get('/ci-tickets');
  const existingTicketMap = {};
  for (const t of existingTickets) {
    const m = t.title.match(/^\[([^\]]+)\]/);
    if (m) existingTicketMap[`${m[1].trim()}::${t.startDate}`] = t;
  }

  let ticketsCreated = 0, ticketsSkipped = 0, assignmentsCreated = 0, assignmentErrors = 0;

  for (const ci of ciTickets) {
    const key = `${ci.ciNumber}::${ci.startDate}`;
    let ticket = existingTicketMap[key] || null;

    if (ticket) {
      console.log(`\n  EXISTS   ${ci.ciNumber} → reusing (${ticket.id})`);
      ticketsSkipped++;
      // Clear old assignments so they can be re-created with correct per-row categories
      if (ticket.assignments && ticket.assignments.length > 0) {
        for (const a of ticket.assignments) {
          await del(`/assignments/${a.id}`);
        }
        console.log(`           Cleared ${ticket.assignments.length} old assignment(s)`);
      }
    } else {
      try {
        ticket = await post('/ci-tickets', {
          title:        ci.title,
          description:  ci.description,
          categoryId:   ci.category ? (categoryMap[ci.category] ?? null) : null,
          startDate:    ci.startDate,
          endDate:      ci.endDate,
          romSize:      ci.romSize,
          componentIds: [component.id],
        });
        ticketsCreated++;
        const wd = workingDaysBetween(ci.startDate, ci.endDate);
        console.log(`\n  CREATED  ${ci.ciNumber}  "${ci.title}"`);
        console.log(`           ${ci.startDate} → ${ci.endDate}  (${wd}wd)  [${ci.romSize}]  (${ticket.id})`);
      } catch (err) {
        console.error(`  ERROR    ${ci.ciNumber}: ${err.message}`);
        continue;
      }
    }

    for (const m of ci.members) {
      const memberId = memberMap[m.name];
      if (!memberId) {
        console.warn(`    WARN   unknown member "${m.name}", skipping`);
        continue;
      }
      try {
        await post('/assignments', {
          teamMemberId:    memberId,
          ciTicketId:      ticket.id,
          loeDays:         m.loe,
          startDate:       m.assignmentStartDate,
          endDate:         m.assignmentEndDate,
          categoryId:      m.category ? (categoryMap[m.category] ?? null) : null,
          bypassPoolCheck: true,
        });
        assignmentsCreated++;
        const catLabel = m.category ? `  [${m.category}]` : '';
        console.log(`    ✓ ${m.name.padEnd(12)}  LOE ${String(m.loe).padEnd(5)}d  ${m.assignmentStartDate} → ${m.assignmentEndDate}${catLabel}`);
      } catch (err) {
        assignmentErrors++;
        console.error(`    ✗ ${m.name} [${m.category || 'no cat'}]: ${err.message}`);
      }
    }
  }

  // ── Summary ───────────────────────────────────────────────────────────────
  console.log(`\n${'═'.repeat(56)}`);
  console.log('  SUMMARY');
  console.log(`${'═'.repeat(56)}`);
  console.log(`  CI Tickets   : ${ticketsCreated} created, ${ticketsSkipped} skipped`);
  console.log(`  Assignments  : ${assignmentsCreated} created, ${assignmentErrors} failed`);
  console.log(`${'═'.repeat(56)}\n`);
}

main().catch(err => { console.error('\nFatal:', err.message); process.exit(1); });
