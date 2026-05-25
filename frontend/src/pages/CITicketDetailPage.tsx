import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import Card from '../components/ui/Card';
import AllocationForm from '../components/features/AllocationForm';
import RomSizeBadge from '../components/features/RomSizeBadge';
import FeasibilityResults from '../components/features/FeasibilityResults';
import { ciTicketApi } from '../api/ci-tickets';
import { teamMemberApi } from '../api/team-members';
import { assignmentApi } from '../api/assignments';
import { feasibilityApi } from '../api/feasibility';
import { CITicketData, TeamMemberData, FeasibilityResult, TicketStatus, VALID_STATUS_TRANSITIONS, COMPLEXITY_FLAG_LABELS, ComplexityFlag } from '../types';
import { showToast } from '../components/ui/Toast';

const statusVariant: Record<TicketStatus, 'default' | 'secondary' | 'success' | 'muted'> = {
  OPEN: 'default',
  IN_PROGRESS: 'secondary',
  COMPLETED: 'success',
  CANCELLED: 'muted',
};

export default function CITicketDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [ticket, setTicket] = useState<CITicketData | null>(null);
  const [members, setMembers] = useState<TeamMemberData[]>([]);
  const [feasibility, setFeasibility] = useState<FeasibilityResult | null>(null);
  const [loadingFeasibility, setLoadingFeasibility] = useState(false);
  const [loading, setLoading] = useState(true);
  const [categoryInput, setCategoryInput] = useState('');
  const [savingCategories, setSavingCategories] = useState(false);

  const load = () => {
    if (!id) return;
    setLoading(true);
    Promise.all([ciTicketApi.get(id), teamMemberApi.list()])
      .then(([t, m]) => { setTicket(t); setMembers(m); })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(load, [id]);

  async function handleStatusChange(newStatus: TicketStatus) {
    if (!id) return;
    try {
      const updated = await ciTicketApi.updateStatus(id, newStatus);
      setTicket(updated);
      showToast(`Status changed to ${newStatus}`, 'success');
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Failed to update status', 'error');
    }
  }

  async function handleAddCategory() {
    if (!id || !ticket) return;
    const val = categoryInput.trim();
    if (!val || ticket.categories.includes(val)) { setCategoryInput(''); return; }
    setSavingCategories(true);
    try {
      const updated = await ciTicketApi.update(id, { categories: [...ticket.categories, val] });
      setTicket(updated);
      setCategoryInput('');
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Failed to update categories', 'error');
    } finally {
      setSavingCategories(false);
    }
  }

  async function handleRemoveCategory(cat: string) {
    if (!id || !ticket) return;
    setSavingCategories(true);
    try {
      const updated = await ciTicketApi.update(id, { categories: ticket.categories.filter((c) => c !== cat) });
      setTicket(updated);
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Failed to update categories', 'error');
    } finally {
      setSavingCategories(false);
    }
  }

  async function handleDeleteAssignment(assignmentId: string) {
    try {
      await assignmentApi.delete(assignmentId);
      showToast('Assignment removed', 'success');
      load();
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Failed to delete', 'error');
    }
  }

  async function handleAssessFeasibility() {
    if (!ticket) return;
    setLoadingFeasibility(true);
    try {
      const result = await feasibilityApi.assess({
        componentIds: ticket.components.map((c) => c.id),
        startDate: ticket.startDate,
        endDate: ticket.endDate,
      });
      setFeasibility(result);
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Feasibility assessment failed', 'error');
    } finally {
      setLoadingFeasibility(false);
    }
  }

  if (loading) return <div className="text-center py-10 text-gray-500">Loading...</div>;
  if (!ticket) return <div className="text-center py-10 text-gray-500">Ticket not found</div>;

  const canAddAssignments = ticket.status === 'OPEN' || ticket.status === 'IN_PROGRESS';
  const validTransitions = VALID_STATUS_TRANSITIONS[ticket.status];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-2xl font-bold">{ticket.title}</h1>
          <div className="flex items-center gap-3 mt-2">
            <Badge variant={statusVariant[ticket.status]}>{ticket.status.replace('_', ' ')}</Badge>
            <span className="text-sm text-gray-500">{ticket.startDate} - {ticket.endDate}</span>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={() => navigate(`/ci-tickets/${id}/edit`)}>Edit</Button>
          <Button variant="secondary" onClick={() => navigate('/ci-tickets')}>Back</Button>
        </div>
      </div>

      {ticket.description && (
        <Card>
          <p className="text-sm text-gray-600">{ticket.description}</p>
        </Card>
      )}

      <Card>
        <h2 className="font-semibold mb-3">Categories</h2>
        <div className="flex flex-wrap gap-2 mb-3">
          {ticket.categories.length === 0 && (
            <span className="text-sm text-gray-400">No categories</span>
          )}
          {ticket.categories.map((cat) => (
            <span key={cat} className="flex items-center gap-1 px-2.5 py-1 bg-blue-50 text-blue-800 border border-blue-200 rounded-full text-sm">
              {cat}
              <button
                onClick={() => handleRemoveCategory(cat)}
                disabled={savingCategories}
                className="text-blue-400 hover:text-blue-700 leading-none disabled:opacity-50"
              >&times;</button>
            </span>
          ))}
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            value={categoryInput}
            onChange={(e) => setCategoryInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAddCategory(); } }}
            placeholder="Add a category…"
            className="flex-1 border rounded-md px-3 py-1.5 text-sm"
          />
          <Button size="sm" variant="secondary" onClick={handleAddCategory} disabled={savingCategories}>Add</Button>
        </div>
      </Card>

      {ticket.romSize && (
        <Card>
          <h2 className="font-semibold mb-3">ROM Sizing</h2>
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-500 w-32">Size:</span>
              <RomSizeBadge size={ticket.romSize} showDecompositionWarning={false} />
            </div>
            {ticket.requiresDecomposition && (
              <div className="mt-2 p-3 bg-red-50 border border-red-200 rounded-md">
                <p className="text-sm text-red-700 font-medium">⚠ Decomposition Required</p>
                <p className="text-xs text-red-600 mt-1">
                  Tickets of this size must be broken into phases before assignment can proceed.
                </p>
              </div>
            )}
            {ticket.complexityFlags && ticket.complexityFlags.length > 0 && (
              <div className="mt-2">
                <p className="text-sm text-gray-500 mb-1">Complexity Flags:</p>
                <ul className="list-disc list-inside space-y-0.5">
                  {ticket.complexityFlags.map((flag) => (
                    <li key={flag} className="text-sm text-gray-700">
                      {COMPLEXITY_FLAG_LABELS[flag as ComplexityFlag]}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </Card>
      )}

      <Card>
        <h2 className="font-semibold mb-3">Components</h2>
        <div className="flex gap-2 flex-wrap">
          {ticket.components.map((c) => (<Badge key={c.id} variant="muted">{c.name}</Badge>))}
        </div>
      </Card>

      {validTransitions.length > 0 && (
        <Card>
          <h2 className="font-semibold mb-3">Status Transitions</h2>
          <div className="flex gap-2">
            {validTransitions.map((status) => (
              <Button
                key={status}
                variant={status === 'CANCELLED' ? 'destructive' : 'primary'}
                size="sm"
                onClick={() => handleStatusChange(status)}
              >
                {status.replace('_', ' ')}
              </Button>
            ))}
          </div>
        </Card>
      )}

      <Card>
        <h2 className="font-semibold mb-3">Assignments ({ticket.assignments.length})</h2>
        {ticket.assignments.length === 0 ? (
          <p className="text-sm text-gray-500">No assignments yet</p>
        ) : (
          <div className="space-y-2">
            {ticket.assignments.map((a) => (
              <div key={a.id} className="flex justify-between items-center py-2 border-b last:border-0">
                <div>
                  <span className="font-medium">{a.teamMember.name}</span>
                  <span className="text-sm text-gray-500 ml-2">({a.allocationPercentage}%)</span>
                </div>
                <Button variant="destructive" size="sm" onClick={() => handleDeleteAssignment(a.id)}>Remove</Button>
              </div>
            ))}
          </div>
        )}
      </Card>

      {canAddAssignments && (
        <AllocationForm ticket={ticket} teamMembers={members} onCreated={load} />
      )}

      <Card>
        <div className="flex justify-between items-center mb-4">
          <h2 className="font-semibold">Feasibility Assessment</h2>
          <Button onClick={handleAssessFeasibility} disabled={loadingFeasibility} size="sm">
            {loadingFeasibility ? 'Assessing...' : 'Assess Feasibility'}
          </Button>
        </div>
        {feasibility && <FeasibilityResults result={feasibility} />}
      </Card>
    </div>
  );
}
