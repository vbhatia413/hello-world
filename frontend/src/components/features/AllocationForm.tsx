import { useState, useEffect } from 'react';
import Button from '../ui/Button';
import { TeamMemberData, CITicketData, PROFICIENCY_WEIGHTS, BandwidthData } from '../../types';
import { assignmentApi } from '../../api/assignments';
import { dashboardApi } from '../../api/dashboard';
import { showToast } from '../ui/Toast';

interface Props {
  ticket: CITicketData;
  teamMembers: TeamMemberData[];
  onCreated: () => void;
}

export default function AllocationForm({ ticket, teamMembers, onCreated }: Props) {
  const [memberId, setMemberId] = useState('');
  const [allocation, setAllocation] = useState(30);
  const [loading, setLoading] = useState(false);
  const [remainingPoolPct, setRemainingPoolPct] = useState<number | null>(null);

  useEffect(() => {
    dashboardApi.getBandwidth(ticket.startDate, ticket.endDate)
      .then((data: BandwidthData) => {
        const { totalTeamCapacity } = data.reserve;
        const raw = data.totals.remainingPool;
        setRemainingPoolPct(totalTeamCapacity > 0 ? Math.round((raw / totalTeamCapacity) * 100) : null);
      })
      .catch(() => setRemainingPoolPct(null));
  }, [ticket.startDate, ticket.endDate]);

  const assignedIds = new Set(ticket.assignments.map((a) => a.teamMember.id));
  const available = teamMembers.filter((m) => !assignedIds.has(m.id));

  const selectedMember = teamMembers.find((m) => m.id === memberId);
  const matchScore = selectedMember ? computeMatchScore(selectedMember, ticket) : 0;
  const wouldBreachReserve = remainingPoolPct !== null && allocation > remainingPoolPct;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!memberId) return;
    setLoading(true);
    try {
      const result = await assignmentApi.create({
        teamMemberId: memberId,
        ciTicketId: ticket.id,
        allocationPercentage: allocation,
      });
      if (result.warnings?.length) {
        result.warnings.forEach((w) => showToast(w.message, 'error'));
      } else {
        showToast('Assignment created', 'success');
      }
      setMemberId('');
      setAllocation(30);
      onCreated();
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Failed to create assignment', 'error');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 p-4 bg-gray-50 rounded-lg">
      <div className="flex items-center justify-between">
        <h3 className="font-medium">Add Assignment</h3>
        {remainingPoolPct !== null && (
          <span className="text-xs text-gray-500">
            Team remaining pool: <strong>{remainingPoolPct}%</strong>
          </span>
        )}
      </div>
      {wouldBreachReserve && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-md text-sm text-red-700">
          ⚠ This allocation ({allocation}%) exceeds the team's remaining assignable pool ({remainingPoolPct}%).
          The reserve would be breached by {allocation - (remainingPoolPct ?? 0)}%.
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Team Member</label>
          <select
            value={memberId}
            onChange={(e) => setMemberId(e.target.value)}
            className="w-full rounded-md border-gray-300 border px-3 py-2 text-sm"
          >
            <option value="">Select...</option>
            {available.map((m) => (
              <option key={m.id} value={m.id}>{m.name} ({m.role})</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Allocation: {allocation}%
          </label>
          <input
            type="range"
            min={1}
            max={100}
            value={allocation}
            onChange={(e) => setAllocation(Number(e.target.value))}
            className="w-full"
          />
        </div>
        <div className="flex items-end gap-4">
          {selectedMember && (
            <div className="text-sm text-gray-600">
              Match: <span className={matchScore >= 66.7 ? 'text-green-600 font-semibold' : matchScore >= 33.3 ? 'text-yellow-600 font-semibold' : 'text-gray-500'}>{matchScore}%</span>
            </div>
          )}
          <Button type="submit" disabled={!memberId || loading} size="sm">
            {loading ? 'Adding...' : 'Add'}
          </Button>
        </div>
      </div>
    </form>
  );
}

function computeMatchScore(member: TeamMemberData, ticket: CITicketData): number {
  const ticketComponentIds = new Set(ticket.components.map((c) => c.id));
  let totalWeight = 0;
  for (const prof of member.proficiencies) {
    if (ticketComponentIds.has(prof.component.id)) {
      totalWeight += PROFICIENCY_WEIGHTS[prof.level];
    }
  }
  const score = (totalWeight / (ticketComponentIds.size * 3)) * 100;
  return Math.round(score * 10) / 10;
}
