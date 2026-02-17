import { useState } from 'react';
import Button from '../ui/Button';
import { TeamMemberData, CITicketData, PROFICIENCY_WEIGHTS } from '../../types';
import { assignmentApi } from '../../api/assignments';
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

  const assignedIds = new Set(ticket.assignments.map((a) => a.teamMember.id));
  const available = teamMembers.filter((m) => !assignedIds.has(m.id));

  const selectedMember = teamMembers.find((m) => m.id === memberId);
  const matchScore = selectedMember ? computeMatchScore(selectedMember, ticket) : 0;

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
      <h3 className="font-medium">Add Assignment</h3>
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
