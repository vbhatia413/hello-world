import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import { teamMemberApi } from '../api/team-members';
import { componentApi } from '../api/components';
import { ComponentData, ProficiencyLevel } from '../types';
import { showToast } from '../components/ui/Toast';

export default function TeamMemberFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;

  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [email, setEmail] = useState('');
  const [housekeeping, setHousekeeping] = useState(20);
  const [proficiencies, setProficiencies] = useState<{ componentId: string; level: ProficiencyLevel }[]>([]);
  const [components, setComponents] = useState<ComponentData[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    componentApi.list().then(setComponents).catch(console.error);
    if (isEdit) {
      teamMemberApi.get(id).then((m) => {
        setName(m.name);
        setRole(m.role);
        setEmail(m.email);
        setHousekeeping(m.housekeepingAllocation);
        setProficiencies(m.proficiencies.map((p) => ({ componentId: p.component.id, level: p.level })));
      }).catch(console.error);
    }
  }, [id, isEdit]);

  function addProficiency() {
    const usedIds = new Set(proficiencies.map((p) => p.componentId));
    const available = components.find((c) => !usedIds.has(c.id));
    if (available) {
      setProficiencies([...proficiencies, { componentId: available.id, level: 'BEGINNER' }]);
    }
  }

  function removeProficiency(idx: number) {
    setProficiencies(proficiencies.filter((_, i) => i !== idx));
  }

  function updateProficiency(idx: number, field: 'componentId' | 'level', value: string) {
    const updated = [...proficiencies];
    updated[idx] = { ...updated[idx], [field]: value };
    setProficiencies(updated);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const data = { name, role, email, housekeepingAllocation: housekeeping, proficiencies };
      if (isEdit) {
        await teamMemberApi.update(id, data);
        showToast('Team member updated', 'success');
      } else {
        await teamMemberApi.create(data);
        showToast('Team member created', 'success');
      }
      navigate('/team-members');
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Failed to save', 'error');
    } finally {
      setLoading(false);
    }
  }

  const usedComponentIds = new Set(proficiencies.map((p) => p.componentId));

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">{isEdit ? 'Edit Team Member' : 'New Team Member'}</h1>
      <Card>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} required
              className="w-full border rounded-md px-3 py-2" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Role *</label>
            <input type="text" value={role} onChange={(e) => setRole(e.target.value)} required
              className="w-full border rounded-md px-3 py-2" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required
              className="w-full border rounded-md px-3 py-2" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Housekeeping Allocation: {housekeeping}%
            </label>
            <input type="range" min={0} max={100} value={housekeeping}
              onChange={(e) => setHousekeeping(Number(e.target.value))} className="w-full" />
          </div>

          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="text-sm font-medium text-gray-700">Proficiencies</label>
              <Button type="button" variant="secondary" size="sm" onClick={addProficiency}
                disabled={proficiencies.length >= components.length}>
                Add Proficiency
              </Button>
            </div>
            <div className="space-y-2">
              {proficiencies.map((p, idx) => (
                <div key={idx} className="flex gap-2 items-center">
                  <select value={p.componentId} onChange={(e) => updateProficiency(idx, 'componentId', e.target.value)}
                    className="flex-1 border rounded-md px-3 py-2 text-sm">
                    {components.filter((c) => c.id === p.componentId || !usedComponentIds.has(c.id)).map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                  <select value={p.level} onChange={(e) => updateProficiency(idx, 'level', e.target.value)}
                    className="border rounded-md px-3 py-2 text-sm">
                    <option value="EXPERT">Expert</option>
                    <option value="INTERMEDIATE">Intermediate</option>
                    <option value="BEGINNER">Beginner</option>
                  </select>
                  <Button type="button" variant="destructive" size="sm" onClick={() => removeProficiency(idx)}>
                    Remove
                  </Button>
                </div>
              ))}
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <Button type="submit" disabled={loading}>{loading ? 'Saving...' : isEdit ? 'Update' : 'Create'}</Button>
            <Button type="button" variant="secondary" onClick={() => navigate('/team-members')}>Cancel</Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
