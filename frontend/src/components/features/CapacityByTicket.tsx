import { MemberBandwidth } from '../../types';

interface Props {
  members: MemberBandwidth[];
  totalTeamCapacity: number;
}

// Distinct colours cycled across tickets
const COLORS = [
  '#3b82f6', // blue-500
  '#8b5cf6', // violet-500
  '#f59e0b', // amber-500
  '#10b981', // emerald-500
  '#ef4444', // red-500
  '#06b6d4', // cyan-500
  '#f97316', // orange-500
  '#84cc16', // lime-500
  '#ec4899', // pink-500
  '#6366f1', // indigo-500
  '#14b8a6', // teal-500
  '#a855f7', // purple-500
];

interface TicketSummary {
  id: string;
  title: string;
  poolPoints: number;        // sum of allocationPercentage across all members
  teamCapacityPct: number;   // poolPoints / totalTeamCapacity * 100
  contributors: { name: string; allocation: number }[];
  color: string;
}

function buildSummaries(members: MemberBandwidth[], totalTeamCapacity: number): TicketSummary[] {
  const map = new Map<string, { title: string; poolPoints: number; contributors: { name: string; allocation: number }[] }>();

  for (const member of members) {
    for (const ta of member.ticketAllocations) {
      const key = ta.ciTicket.id;
      if (!map.has(key)) {
        map.set(key, { title: ta.ciTicket.title, poolPoints: 0, contributors: [] });
      }
      const entry = map.get(key)!;
      entry.poolPoints += ta.allocationPercentage;
      entry.contributors.push({ name: member.teamMember.name, allocation: ta.allocationPercentage });
    }
  }

  const summaries: TicketSummary[] = Array.from(map.entries()).map(([id, entry], i) => ({
    id,
    title: entry.title,
    poolPoints: entry.poolPoints,
    teamCapacityPct: totalTeamCapacity > 0
      ? Math.round((entry.poolPoints / totalTeamCapacity) * 100)
      : 0,
    contributors: entry.contributors.sort((a, b) => b.allocation - a.allocation),
    color: COLORS[i % COLORS.length],
  }));

  return summaries.sort((a, b) => b.poolPoints - a.poolPoints);
}

export default function CapacityByTicket({ members, totalTeamCapacity }: Props) {
  const tickets = buildSummaries(members, totalTeamCapacity);

  if (tickets.length === 0) {
    return <p className="text-sm text-gray-500">No active assignments in this date range.</p>;
  }

  const totalAssignedPct = tickets.reduce((s, t) => s + t.teamCapacityPct, 0);

  return (
    <div className="space-y-5">

      {/* Stacked bar — each segment = one ticket's share of total team capacity */}
      <div>
        <p className="text-xs text-gray-500 mb-1">
          {totalAssignedPct}% of team capacity committed across {tickets.length} CI ticket{tickets.length !== 1 ? 's' : ''}
        </p>
        <div className="flex h-7 rounded-lg overflow-hidden bg-gray-100 border border-gray-200">
          {tickets.map((t) => (
            <div
              key={t.id}
              style={{ width: `${t.teamCapacityPct}%`, backgroundColor: t.color }}
              className="flex items-center justify-center text-xs text-white font-medium overflow-hidden"
              title={`${t.title}: ${t.teamCapacityPct}%`}
            >
              {t.teamCapacityPct >= 5 && `${t.teamCapacityPct}%`}
            </div>
          ))}
          {/* Unallocated remainder */}
          {100 - totalAssignedPct > 0 && (
            <div
              style={{ width: `${100 - totalAssignedPct}%` }}
              className="bg-gray-100"
              title={`Unallocated: ${100 - totalAssignedPct}%`}
            />
          )}
        </div>
      </div>

      {/* Per-ticket rows */}
      <div className="space-y-3">
        {tickets.map((t) => (
          <div key={t.id} className="space-y-1">
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className="inline-block w-2.5 h-2.5 rounded-sm flex-shrink-0"
                  style={{ backgroundColor: t.color }}
                />
                <span className="font-medium text-gray-800 truncate" title={t.title}>
                  {t.title}
                </span>
              </div>
              <span className="text-gray-700 font-semibold ml-4 flex-shrink-0">
                {t.teamCapacityPct}%
              </span>
            </div>

            {/* Bar scaled to full team capacity */}
            <div className="h-3 rounded-full bg-gray-100 overflow-hidden">
              <div
                className="h-full rounded-full"
                style={{ width: `${t.teamCapacityPct}%`, backgroundColor: t.color, opacity: 0.75 }}
              />
            </div>

            {/* Contributing members */}
            <div className="flex flex-wrap gap-1 pt-0.5">
              {t.contributors.map((c) => (
                <span
                  key={c.name}
                  className="inline-flex items-center text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-600"
                >
                  {c.name}
                  <span className="ml-1 font-medium text-gray-800">{c.allocation}%</span>
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
