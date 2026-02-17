import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import { ciTicketApi } from '../api/ci-tickets';
import { componentApi } from '../api/components';
import { ComponentData } from '../types';
import { showToast } from '../components/ui/Toast';

export default function CITicketFormPage() {
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selectedComponentIds, setSelectedComponentIds] = useState<string[]>([]);
  const [components, setComponents] = useState<ComponentData[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    componentApi.list().then(setComponents).catch(console.error);
  }, []);

  function toggleComponent(id: string) {
    setSelectedComponentIds((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (selectedComponentIds.length === 0) {
      showToast('Select at least one component', 'error');
      return;
    }
    setLoading(true);
    try {
      await ciTicketApi.create({ title, description: description || undefined, startDate, endDate, componentIds: selectedComponentIds });
      showToast('Ticket created', 'success');
      navigate('/ci-tickets');
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Failed to create', 'error');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">New CI Ticket</h1>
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
            <Button type="submit" disabled={loading}>{loading ? 'Creating...' : 'Create Ticket'}</Button>
            <Button type="button" variant="secondary" onClick={() => navigate('/ci-tickets')}>Cancel</Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
