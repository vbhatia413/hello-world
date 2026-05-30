import { useState, useEffect } from 'react';
import Button from '../ui/Button';
import { TicketCategory } from '../../types';
import { assignmentApi } from '../../api/assignments';
import { ticketCategoryApi } from '../../api/ticket-categories';
import { showToast } from '../ui/Toast';

interface Assignment {
  id: string;
  teamMember: { id: string; name: string };
  loeDays: number;
  startDate: string;
  endDate: string;
  category: TicketCategory | null;
}

interface Props {
  assignment: Assignment;
  ticketStartDate: string;
  ticketEndDate: string;
  onDeleted: () => void;
  onUpdated: () => void;
}

export default function AssignmentRow({ assignment, ticketStartDate, ticketEndDate, onDeleted, onUpdated }: Props) {
  const [editing, setEditing] = useState(false);
  const [loeDays, setLoeDays] = useState(assignment.loeDays);
  const [startDate, setStartDate] = useState(assignment.startDate);
  const [endDate, setEndDate] = useState(assignment.endDate);
  const [categoryId, setCategoryId] = useState(assignment.category?.id ?? '');
  const [allCategories, setAllCategories] = useState<TicketCategory[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    ticketCategoryApi.list().then(setAllCategories).catch(() => {});
  }, []);

  function openEdit() {
    setLoeDays(assignment.loeDays);
    setStartDate(assignment.startDate);
    setEndDate(assignment.endDate);
    setCategoryId(assignment.category?.id ?? '');
    setEditing(true);
  }

  async function handleSave() {
    setSaving(true);
    try {
      await assignmentApi.update(assignment.id, {
        loeDays,
        startDate,
        endDate,
        categoryId: categoryId || null,
      });
      showToast('Assignment updated', 'success');
      setEditing(false);
      onUpdated();
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Failed to update assignment', 'error');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    try {
      await assignmentApi.delete(assignment.id);
      showToast('Assignment removed', 'success');
      onDeleted();
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Failed to remove assignment', 'error');
    }
  }

  if (editing) {
    return (
      <div className="py-3 border-b last:border-0 space-y-3">
        <p className="text-sm font-medium text-gray-700">{assignment.teamMember.name}</p>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">LOE (person-days)</label>
            <input
              type="number"
              min={1}
              value={loeDays}
              onChange={(e) => setLoeDays(Math.max(1, Number(e.target.value)))}
              className="w-full rounded border border-gray-300 px-2 py-1.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Category</label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full rounded border border-gray-300 px-2 py-1.5 text-sm"
            >
              <option value="">— No category —</option>
              {allCategories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Start Date</label>
            <input
              type="date"
              value={startDate}
              min={ticketStartDate}
              max={ticketEndDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full rounded border border-gray-300 px-2 py-1.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">End Date</label>
            <input
              type="date"
              value={endDate}
              min={startDate}
              max={ticketEndDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full rounded border border-gray-300 px-2 py-1.5 text-sm"
            />
          </div>
        </div>
        <div className="flex gap-2">
          <Button size="sm" onClick={handleSave} disabled={saving}>
            {saving ? 'Saving...' : 'Save'}
          </Button>
          <Button size="sm" variant="secondary" onClick={() => setEditing(false)} disabled={saving}>
            Cancel
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex justify-between items-center py-2 border-b last:border-0">
      <div>
        <span className="font-medium">{assignment.teamMember.name}</span>
        <span className="text-sm text-gray-500 ml-2">{assignment.loeDays}d LOE</span>
        <span className="text-xs text-gray-400 ml-3">{assignment.startDate} → {assignment.endDate}</span>
        {assignment.category && (
          <span className="ml-2 inline-block px-2 py-0.5 bg-blue-50 text-blue-700 border border-blue-200 rounded-full text-xs">
            {assignment.category.name}
          </span>
        )}
      </div>
      <div className="flex gap-2">
        <Button variant="secondary" size="sm" onClick={openEdit}>Edit</Button>
        <Button variant="destructive" size="sm" onClick={handleDelete}>Remove</Button>
      </div>
    </div>
  );
}
