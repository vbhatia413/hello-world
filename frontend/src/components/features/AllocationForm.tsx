import { useState, useEffect } from 'react';
import Button from '../ui/Button';
import { TeamMemberData, CITicketData, TicketCategory, PROFICIENCY_WEIGHTS, BandwidthData } from '../../types';
import { assignmentApi } from '../../api/assignments';
import { dashboardApi } from '../../api/dashboard';
import { ticketCategoryApi } from '../../api/ticket-categories';
import { showToast } from '../ui/Toast';

interface Props {
  ticket: CITicketData;
  teamMembers: TeamMemberData[];
  onCreated: () => void;
}

export default function AllocationForm({ ticket, teamMembers, onCreated }: Props) {
  const [memberId, setMemberId] = useState('');
  const [loeDays, setLoeDays] = useState(1);
  const [startDate, setStartDate] = useState(ticket.startDate);
  const [endDate, setEndDate] = useState(ticket.endDate);
  const [categoryId, setCategoryId] = useState<string>('');
  const [allCategories, setAllCategories] = useState<TicketCategory[]>([]);
  const [loading, setLoading] = useState(false);
  const [remainingPoolDays, setRemainingPoolDays] = useState<number | null>(null);

  useEffect(() => {
    ticketCategoryApi.list().then(setAllCategories).catch(() => {});
  }, []);

  useEffect(() => {
    dashboardApi.getBandwidth(startDate, endDate)
      .then((data: BandwidthData) => setRemainingPoolDays(data.totals.remainingPool))
      .catch(() => setRemainingPoolDays(null));
  }, [startDate, endDate]);

  const assignedIds = new Set(ticket.assignments.map((a) => a.teamMember.id));
  const available = teamMembers.filter((m) => !assignedIds.has(m.id));

  const selectedMember = teamMembers.find((m) => m.id === memberId);
  const matchScore = selectedMember ? computeMatchScore(selectedMember, ticket) : 0;
  const wouldBreachReserve = remainingPoolDays !== null && loeDays > remainingPoolDays;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!memberId) return;
    setLoading(true);
    try {
      const result = await assignmentApi.create({
        teamMemberId: memberId,
        ciTicketId: ticket.id,
        loeDays,
        startDate,
        endDate,
        categoryId: categoryId || null,
      });
      if (result.warnings?.length) {
        result.warnings.forEach((w) => showToast(w.message, 'error'));
      } else {
        showToast('Assignment created', 'success');
      }
      setMemberId('');
      setLoeDays(1);
      setStartDate(ticket.startDate);
      setEndDate(ticket.endDate);
      setCategoryId('');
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
        {remainingPoolDays !== null && (
          <span className="text-xs text-gray-500">
            Team remaining pool: <strong>{remainingPoolDays} days</strong>
          </span>
        )}
      </div>
      {wouldBreachReserve && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-md text-sm text-red-700">
          ⚠ This LOE ({loeDays}d) exceeds the team's remaining assignable pool ({remainingPoolDays}d).
          The reserve would be breached by {loeDays - (remainingPoolDays ?? 0)} days.
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
          <label className="block text-sm font-medium text-gray-700 mb-1">LOE (person-days)</label>
          <input
            type="number"
            min={1}
            value={loeDays}
            onChange={(e) => setLoeDays(Math.max(1, Number(e.target.value)))}
            className="w-full rounded-md border-gray-300 border px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Assignment Start Date</label>
          <input
            type="date"
            value={startDate}
            min={ticket.startDate}
            max={ticket.endDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="w-full rounded-md border-gray-300 border px-3 py-2 text-sm"
          />
          <p className="text-xs text-gray-400 mt-0.5">Min: {ticket.startDate}</p>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Assignment End Date</label>
          <input
            type="date"
            value={endDate}
            min={startDate}
            max={ticket.endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="w-full rounded-md border-gray-300 border px-3 py-2 text-sm"
          />
          <p className="text-xs text-gray-400 mt-0.5">Max: {ticket.endDate}</p>
        </div>
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="w-full rounded-md border-gray-300 border px-3 py-2 text-sm"
          >
            <option value="">— No category —</option>
            {allCategories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
      </div>
      <div className="flex items-center gap-4">
        {selectedMember && (
          <div className="text-sm text-gray-600">
            Match: <span className={matchScore >= 66.7 ? 'text-green-600 font-semibold' : matchScore >= 33.3 ? 'text-yellow-600 font-semibold' : 'text-gray-500'}>{matchScore}%</span>
          </div>
        )}
        <Button type="submit" disabled={!memberId || loading} size="sm">
          {loading ? 'Adding...' : 'Add'}
        </Button>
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
