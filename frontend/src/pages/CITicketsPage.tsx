import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import RomSizeBadge from '../components/features/RomSizeBadge';
import { ciTicketApi } from '../api/ci-tickets';
import { CITicketData, TicketStatus } from '../types';
import { showToast } from '../components/ui/Toast';

const statusVariant: Record<TicketStatus, 'default' | 'secondary' | 'success' | 'muted'> = {
  OPEN: 'default',
  IN_PROGRESS: 'secondary',
  COMPLETED: 'success',
  CANCELLED: 'muted',
};

export default function CITicketsPage() {
  const navigate = useNavigate();
  const [tickets, setTickets] = useState<CITicketData[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    ciTicketApi.list().then(setTickets).catch(console.error).finally(() => setLoading(false));
  };

  useEffect(load, []);

  async function handleDelete(id: string, title: string) {
    if (!confirm(`Delete "${title}"?`)) return;
    try {
      await ciTicketApi.delete(id);
      showToast('Ticket deleted', 'success');
      load();
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Failed to delete', 'error');
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">CI Tickets</h1>
        <Link to="/ci-tickets/new">
          <Button>Create Ticket</Button>
        </Link>
      </div>

      {loading ? (
        <div className="text-center py-10 text-gray-500">Loading...</div>
      ) : (
        <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Title</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ROM</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date Range</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Category</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Components</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Assigned</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {tickets.map((t) => (
                <tr key={t.id}>
                  <td className="px-6 py-4">
                    <Link to={`/ci-tickets/${t.id}`} className="font-medium text-blue-600 hover:underline">
                      {t.title}
                    </Link>
                  </td>
                  <td className="px-6 py-4"><Badge variant={statusVariant[t.status]}>{t.status.replace('_', ' ')}</Badge></td>
                  <td className="px-6 py-4">
                    {t.romSize && <RomSizeBadge size={t.romSize} />}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">{t.startDate} - {t.endDate}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    {t.category ? (
                      <span className="px-2 py-0.5 bg-blue-50 text-blue-700 border border-blue-200 rounded-full text-xs">
                        {t.category.name}
                      </span>
                    ) : (
                      <span className="text-gray-400">—</span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex gap-1 flex-wrap">
                      {t.components.map((c) => (<Badge key={c.id} variant="muted">{c.name}</Badge>))}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm">{t.assignments.length}</td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex gap-2 justify-end">
                      <Button variant="secondary" size="sm" onClick={() => navigate(`/ci-tickets/${t.id}/edit`)}>Edit</Button>
                      <Button variant="destructive" size="sm" onClick={() => handleDelete(t.id, t.title)}>Delete</Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
