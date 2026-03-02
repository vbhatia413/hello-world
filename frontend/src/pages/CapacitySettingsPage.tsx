import { useEffect, useState } from 'react';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import { capacityReserveApi } from '../api/capacity-reserve';
import { showToast } from '../components/ui/Toast';

export default function CapacitySettingsPage() {
  const [current, setCurrent] = useState<number | null>(null);
  const [input, setInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    capacityReserveApi.get()
      .then((data) => {
        setCurrent(data.reservePercentage);
        setInput(String(data.reservePercentage));
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    const value = parseInt(input, 10);
    if (isNaN(value) || value < 1 || value > 50) {
      showToast('Reserve must be between 1% and 50%', 'error');
      return;
    }
    setSaving(true);
    try {
      const updated = await capacityReserveApi.update(value);
      setCurrent(updated.reservePercentage);
      setInput(String(updated.reservePercentage));
      showToast('Capacity reserve updated', 'success');
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Failed to save', 'error');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold">Capacity Settings</h1>

      <Card>
        <h2 className="font-semibold mb-1">Team Capacity Reserve</h2>
        <p className="text-sm text-gray-500 mb-4">
          This percentage of total team capacity is reserved for support, ad-hoc, and production
          tasks. It applies at the team level and reduces the pool available for CI ticket assignments.
        </p>

        {loading ? (
          <div className="text-sm text-gray-500">Loading...</div>
        ) : (
          <>
            {current !== null && (
              <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-md">
                <p className="text-sm text-blue-800">
                  Current reserve: <strong>{current}%</strong>
                </p>
              </div>
            )}
            <form onSubmit={handleSave} className="flex items-end gap-3">
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  New Reserve Percentage (1–50)
                </label>
                <input
                  type="number"
                  min={1}
                  max={50}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  className="w-full border rounded-md px-3 py-2"
                  required
                />
              </div>
              <Button type="submit" disabled={saving}>
                {saving ? 'Saving...' : 'Save'}
              </Button>
            </form>
          </>
        )}
      </Card>
    </div>
  );
}
