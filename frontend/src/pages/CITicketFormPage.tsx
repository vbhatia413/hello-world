import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import AllocationForm from '../components/features/AllocationForm';
import AssignmentRow from '../components/features/AssignmentRow';
import { ciTicketApi } from '../api/ci-tickets';
import { componentApi } from '../api/components';
import { teamMemberApi } from '../api/team-members';
import { ticketCategoryApi } from '../api/ticket-categories';
import { ComponentData, TicketCategory, RomSize, ComplexityFlag, ROM_SIZE_OPTIONS, COMPLEXITY_FLAG_LABELS, CITicketData, TeamMemberData } from '../types';
import { showToast } from '../components/ui/Toast';

const COMPLEXITY_FLAGS = Object.keys(COMPLEXITY_FLAG_LABELS) as ComplexityFlag[];

export default function CITicketFormPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEdit = !!id;

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [romSize, setRomSize] = useState<RomSize>('M');
  const [complexityFlags, setComplexityFlags] = useState<ComplexityFlag[]>([]);
  const [categoryId, setCategoryId] = useState<string>('');
  const [allCategories, setAllCategories] = useState<TicketCategory[]>([]);
  const [selectedComponentIds, setSelectedComponentIds] = useState<string[]>([]);
  const [components, setComponents] = useState<ComponentData[]>([]);
  const [loading, setLoading] = useState(false);
  const [ticket, setTicket] = useState<CITicketData | null>(null);
  const [teamMembers, setTeamMembers] = useState<TeamMemberData[]>([]);

  const loadTicket = () => {
    if (isEdit && id) {
      ciTicketApi.get(id).then((t) => {
        setTicket(t);
        setTitle(t.title);
        setDescription(t.description ?? '');
        setStartDate(t.startDate);
        setEndDate(t.endDate);
        setRomSize(t.romSize);
        setComplexityFlags((t.complexityFlags ?? []) as ComplexityFlag[]);
        setCategoryId(t.category?.id ?? '');
        setSelectedComponentIds(t.components.map((c) => c.id));
      }).catch(console.error);
    }
  };

  useEffect(() => {
    componentApi.list().then(setComponents).catch(console.error);
    ticketCategoryApi.list().then(setAllCategories).catch(console.error);
    if (isEdit) teamMemberApi.list().then(setTeamMembers).catch(console.error);
    loadTicket();
  }, [id, isEdit]);

  function toggleComponent(cid: string) {
    setSelectedComponentIds((prev) =>
      prev.includes(cid) ? prev.filter((c) => c !== cid) : [...prev, cid]
    );
  }

  function toggleFlag(flag: ComplexityFlag) {
    setComplexityFlags((prev) =>
      prev.includes(flag) ? prev.filter((f) => f !== flag) : [...prev, flag]
    );
  }

  const selectedRomOption = ROM_SIZE_OPTIONS.find((o) => o.value === romSize);
  const requiresDecomposition = romSize === 'XXL' || romSize === 'XXXL';

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (selectedComponentIds.length === 0) {
      showToast('Select at least one component', 'error');
      return;
    }
    setLoading(true);
    try {
      const data = {
        title,
        description: description || undefined,
        categoryId: categoryId || null,
        startDate,
        endDate,
        romSize,
        complexityFlags: complexityFlags.length > 0 ? complexityFlags : undefined,
        componentIds: selectedComponentIds,
      };
      if (isEdit && id) {
        await ciTicketApi.update(id, data);
        showToast('Ticket updated', 'success');
        loadTicket();
      } else {
        await ciTicketApi.create(data);
        showToast('Ticket created', 'success');
        navigate('/ci-tickets');
      }
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Failed to save', 'error');
    } finally {
      setLoading(false);
    }
  }

  const canAddAssignments = ticket && (ticket.status === 'OPEN' || ticket.status === 'IN_PROGRESS');

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">{isEdit ? 'Edit CI Ticket' : 'New CI Ticket'}</h1>
      <Card>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Title *</label>
            <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} required
              className="w-full border rounded-md px-3 py-2" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3}
              className="w-full border rounded-md px-3 py-2" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Start Date *</label>
              <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} required
                className="w-full border rounded-md px-3 py-2" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">End Date *</label>
              <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} required
                className="w-full border rounded-md px-3 py-2" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">ROM Size *</label>
            <select value={romSize} onChange={(e) => setRomSize(e.target.value as RomSize)} required
              className="w-full border rounded-md px-3 py-2">
              {ROM_SIZE_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.value} — {o.loe} (typical elapsed: {o.elapsed})
                </option>
              ))}
            </select>
            {selectedRomOption && (
              <p className="mt-1 text-xs text-gray-500">
                LOE: {selectedRomOption.loe} · Elapsed: {selectedRomOption.elapsed}
              </p>
            )}
            {requiresDecomposition && (
              <p className="mt-1 text-xs text-red-600 font-medium">
                ⚠ Tickets of this size must be broken into phases before assignment.
              </p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Complexity Flags</label>
            <div className="space-y-1.5">
              {COMPLEXITY_FLAGS.map((flag) => (
                <label key={flag} className="flex items-center gap-2 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={complexityFlags.includes(flag)}
                    onChange={() => toggleFlag(flag)}
                    className="rounded"
                  />
                  <span>{COMPLEXITY_FLAG_LABELS[flag]}</span>
                </label>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full border rounded-md px-3 py-2"
            >
              <option value="">— No category —</option>
              {allCategories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
            {allCategories.length === 0 && (
              <p className="mt-1 text-xs text-gray-400">No categories defined yet. Create one on the Categories page.</p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Components * (select at least one)</label>
            <div className="flex flex-wrap gap-2">
              {components.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => toggleComponent(c.id)}
                  className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-colors ${
                    selectedComponentIds.includes(c.id)
                      ? 'bg-blue-100 text-blue-800 border-blue-300'
                      : 'bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100'
                  }`}
                >
                  {c.name}
                </button>
              ))}
            </div>
          </div>
          <div className="flex gap-3 pt-4">
            <Button type="submit" disabled={loading}>
              {loading ? 'Saving...' : isEdit ? 'Update Ticket' : 'Create Ticket'}
            </Button>
            <Button type="button" variant="secondary" onClick={() => navigate(isEdit && id ? `/ci-tickets/${id}` : '/ci-tickets')}>
              Cancel
            </Button>
          </div>
        </form>
      </Card>

      {isEdit && ticket && (
        <Card className="mt-6">
          <h2 className="font-semibold mb-3">Assignments ({ticket.assignments.length})</h2>
          {ticket.assignments.length === 0 ? (
            <p className="text-sm text-gray-500 mb-4">No assignments yet</p>
          ) : (
            <div className="mb-4">
              {ticket.assignments.map((a) => (
                <AssignmentRow
                  key={a.id}
                  assignment={a}
                  ticketStartDate={ticket.startDate}
                  ticketEndDate={ticket.endDate}
                  onDeleted={loadTicket}
                  onUpdated={loadTicket}
                />
              ))}
            </div>
          )}
          {canAddAssignments && (
            <AllocationForm ticket={ticket} teamMembers={teamMembers} onCreated={loadTicket} />
          )}
          {!canAddAssignments && (
            <p className="text-xs text-gray-400">Assignments can only be added when the ticket is Open or In Progress.</p>
          )}
        </Card>
      )}
    </div>
  );
}
