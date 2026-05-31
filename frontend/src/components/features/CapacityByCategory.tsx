import { MemberBandwidth } from '../../types';

interface Props {
  members: MemberBandwidth[];
  totalTeamCapacity: number;
  dashWindowDays: number;
}

const COLORS = [
  '#3b82f6', // blue-500
  '#f59e0b', // amber-500
  '#10b981', // emerald-500
  '#8b5cf6', // violet-500
  '#ef4444', // red-500
  '#06b6d4', // cyan-500
  '#f97316', // orange-500
  '#84cc16', // lime-500
  '#ec4899', // pink-500
  '#6366f1', // indigo-500
];

interface CategorySummary {
  category: string;
  loeDays: number;
  teamCapacityPct: number;
  ticketCount: number;
  color: string;
}

function buildSummaries(members: MemberBandwidth[], dashWindowDays: number): CategorySummary[] {
  const map = new Map<string, { loeDays: number; ticketIds: Set<string> }>();
  const teamTotalDays = members.length * dashWindowDays;

  for (const member of members) {
    for (const ta of member.ticketAllocations) {
      const cat = ta.categoryName ?? 'Uncategorized';
      if (!map.has(cat)) map.set(cat, { loeDays: 0, ticketIds: new Set() });
      const entry = map.get(cat)!;
      entry.loeDays += ta.loeDays;
      entry.ticketIds.add(ta.ciTicket.id);
    }
  }

  return Array.from(map.entries())
    .map(([category, { loeDays, ticketIds }], i) => ({
      category,
      loeDays,
      teamCapacityPct: teamTotalDays > 0
        ? Math.round((loeDays / teamTotalDays) * 100)
        : 0,
      ticketCount: ticketIds.size,
      color: COLORS[i % COLORS.length],
    }))
    .sort((a, b) => b.loeDays - a.loeDays);
}

export default function CapacityByCategory({ members, dashWindowDays }: Props) {
  const categories = buildSummaries(members, dashWindowDays);

  if (categories.length === 0) {
    return <p className="text-sm text-gray-500">No active assignments in this date range.</p>;
  }

  const totalAssignedPct = categories.reduce((s, c) => s + c.teamCapacityPct, 0);

  return (
    <div className="space-y-5">

      {/* Stacked bar */}
      <div>
        <p className="text-xs text-gray-500 mb-1">
          {totalAssignedPct}% of team capacity ({categories.reduce((s, c) => s + c.loeDays, 0)} days) across {categories.length} categor{categories.length !== 1 ? 'ies' : 'y'}
        </p>
        <div className="flex h-7 rounded-lg overflow-hidden bg-gray-100 border border-gray-200">
          {categories.map((c) => (
            <div
              key={c.category}
              style={{ width: `${c.teamCapacityPct}%`, backgroundColor: c.color }}
              className="flex items-center justify-center text-xs text-white font-medium overflow-hidden"
              title={`${c.category}: ${c.teamCapacityPct}%`}
            >
              {c.teamCapacityPct >= 6 && `${c.teamCapacityPct}%`}
            </div>
          ))}
          {100 - totalAssignedPct > 0 && (
            <div
              style={{ width: `${100 - totalAssignedPct}%` }}
              className="bg-gray-100"
              title={`Unallocated: ${100 - totalAssignedPct}%`}
            />
          )}
        </div>
      </div>

      {/* Per-category rows */}
      <div className="space-y-3">
        {categories.map((c) => (
          <div key={c.category} className="space-y-1">
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2">
                <span className="inline-block w-2.5 h-2.5 rounded-sm flex-shrink-0" style={{ backgroundColor: c.color }} />
                <span className="font-medium text-gray-800">{c.category}</span>
                <span className="text-xs text-gray-400">({c.ticketCount} CI{c.ticketCount !== 1 ? 's' : ''})</span>
              </div>
              <span className="font-semibold text-gray-700">{c.loeDays}d · {c.teamCapacityPct}%</span>
            </div>
            <div className="h-3 rounded-full bg-gray-100 overflow-hidden">
              <div
                className="h-full rounded-full"
                style={{ width: `${c.teamCapacityPct}%`, backgroundColor: c.color, opacity: 0.75 }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-3 pt-1">
        {categories.map((c) => (
          <span key={c.category} className="flex items-center gap-1.5 text-xs text-gray-500">
            <span className="inline-block w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: c.color }} />
            {c.category}
          </span>
        ))}
      </div>
    </div>
  );
}
