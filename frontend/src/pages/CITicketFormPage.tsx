import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import { ciTicketApi } from '../api/ci-tickets';
import { componentApi } from '../api/components';
import { ComponentData, RomSize, ComplexityFlag, ROM_SIZE_OPTIONS, COMPLEXITY_FLAG_LABELS } from '../types';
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
  const [categories, setCategories] = useState<string[]>([]);
  const [categoryInput, setCategoryInput] = useState('');
  const [selectedComponentIds, setSelectedComponentIds] = useState<string[]>([]);
  const [components, setComponents] = useState<ComponentData[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    componentApi.list().then(setComponents).catch(console.error);
    if (isEdit && id) {
      ciTicketApi.get(id).then((t) => {
        setTitle(t.title);
        setDescription(t.description ?? '');
        setStartDate(t.startDate);
        setEndDate(t.endDate);
        setRomSize(t.romSize);
        setComplexityFlags((t.complexityFlags ?? []) as ComplexityFlag[]);
        setCategories(t.categories ?? []);
        setSelectedComponentIds(t.components.map((c) => c.id));
      }).catch(console.error);
    }
  }, [id, isEdit]);

  function addCategory() {
    const val = categoryInput.trim();
    if (val && !categories.includes(val)) setCategories((prev) => [...prev, val]);
    setCategoryInput('');
  }

  function removeCategory(cat: string) {
    setCategories((prev) => prev.filter((c) => c !== cat));
  }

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
        categories: categories.length > 0 ? categories : [],
        startDate,
        endDate,
        romSize,
        complexityFlags: complexityFlags.length > 0 ? complexityFlags : undefined,
        componentIds: selectedComponentIds,
      };
      if (isEdit && id) {
        await ciTicketApi.update(id, data);
        showToast('Ticket updated', 'success');
        navigate(`/ci-tickets/${id}`);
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
            <label className="block text-sm font-medium text-gray-700 mb-1">Categories</label>
            <div className="flex gap-2 mb-2 flex-wrap">
              {categories.map((cat) => (
                <span key={cat} className="flex items-center gap-1 px-2.5 py-1 bg-blue-50 text-blue-800 border border-blue-200 rounded-full text-sm">
                  {cat}
                  <button type="button" onClick={() => removeCategory(cat)} className="text-blue-400 hover:text-blue-700 leading-none">&times;</button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={categoryInput}
                onChange={(e) => setCategoryInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addCategory(); } }}
                placeholder="Type a category and press Enter"
                className="flex-1 border rounded-md px-3 py-2 text-sm"
              />
              <button type="button" onClick={addCategory} className="px-3 py-2 bg-gray-100 border rounded-md text-sm hover:bg-gray-200">Add</button>
            </div>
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
    </div>
  );
}
