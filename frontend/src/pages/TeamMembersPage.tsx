import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import ProficiencyBadge from '../components/features/ProficiencyBadge';
import { teamMemberApi } from '../api/team-members';
import { TeamMemberData } from '../types';
import { showToast } from '../components/ui/Toast';

export default function TeamMembersPage() {
  const [members, setMembers] = useState<TeamMemberData[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    teamMemberApi.list().then(setMembers).catch(console.error).finally(() => setLoading(false));
  };

  useEffect(load, []);

  async function handleDelete(id: string, name: string) {
    if (!confirm(`Delete ${name}?`)) return;
    try {
      await teamMemberApi.delete(id);
      showToast('Team member deleted', 'success');
      load();
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Failed to delete', 'error');
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Team Members</h1>
        <Link to="/team-members/new">
          <Button>Add Team Member</Button>
        </Link>
      </div>

      {loading ? (
        <div className="text-center py-10 text-gray-500">Loading...</div>
      ) : (
        <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Role</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Housekeeping</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Proficiencies</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {members.map((m) => (
                <tr key={m.id}>
                  <td className="px-6 py-4 font-medium">{m.name}</td>
                  <td className="px-6 py-4 text-sm text-gray-500">{m.role}</td>
                  <td className="px-6 py-4 text-sm text-gray-500">{m.email}</td>
                  <td className="px-6 py-4 text-sm"><Badge>{m.housekeepingAllocation}%</Badge></td>
                  <td className="px-6 py-4">
                    <div className="flex gap-1 flex-wrap">
                      {m.proficiencies.map((p) => (
                        <ProficiencyBadge key={p.id} level={p.level} component={p.component.name} />
                      ))}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right space-x-2">
                    <Link to={`/team-members/${m.id}`}>
                      <Button variant="ghost" size="sm">Edit</Button>
                    </Link>
                    <Button variant="destructive" size="sm" onClick={() => handleDelete(m.id, m.name)}>Delete</Button>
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
