import { useEffect, useState } from 'react';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import ScenarioComparison from '../components/features/ScenarioComparison';
import { scenarioApi } from '../api/scenarios';
import { ciTicketApi } from '../api/ci-tickets';
import { componentApi } from '../api/components';
import { CITicketData, ComponentData, RomSize, ROM_SIZE_OPTIONS, ScenarioResult } from '../types';
import { showToast } from '../components/ui/Toast';

interface SavedScenario {
  name: string;
  result: ScenarioResult;
}

export default function ScenarioPlannerPage() {
  const [tickets, setTickets] = useState<CITicketData[]>([]);
  const [components, setComponents] = useState<ComponentData[]>([]);
  const [romSize, setRomSize] = useState<RomSize>('M');
  const [startDate, setStartDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [endDate, setEndDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 90);
    return d.toISOString().slice(0, 10);
  });
  const [selectedComponentIds, setSelectedComponentIds] = useState<string[]>([]);
  const [pausedTicketIds, setPausedTicketIds] = useState<string[]>([]);
  const [running, setRunning] = useState(false);
  const [scenarios, setScenarios] = useState<SavedScenario[]>([]);

  useEffect(() => {
    Promise.all([
      ciTicketApi.list(),
      componentApi.list(),
    ]).then(([t, c]) => {
      setTickets(t.filter((ticket) => ticket.status === 'OPEN' || ticket.status === 'IN_PROGRESS'));
      setComponents(c);
    }).catch(console.error);
  }, []);

  function toggleComponent(id: string) {
    setSelectedComponentIds((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]
    );
  }

  function togglePaused(id: string) {
    setPausedTicketIds((prev) =>
      prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id]
    );
  }

  async function handleRun(e: React.FormEvent) {
    e.preventDefault();
    if (selectedComponentIds.length === 0) {
      showToast('Select at least one component', 'error');
      return;
    }
    if (scenarios.length >= 3) {
      showToast('Maximum 3 scenarios. Clear to start over.', 'error');
      return;
    }
    setRunning(true);
    try {
      const result = await scenarioApi.run({
        componentIds: selectedComponentIds,
        romSize,
        requestedStartDate: startDate,
        endDate,
        pausedTicketIds,
      });
      const name = pausedTicketIds.length === 0
        ? `Baseline (no pauses)`
        : `Pause ${pausedTicketIds.length} ticket${pausedTicketIds.length > 1 ? 's' : ''}`;
      setScenarios((prev) => [...prev, { name, result }]);
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Scenario run failed', 'error');
    } finally {
      setRunning(false);
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Scenario Planner</h1>
        {scenarios.length > 0 && (
          <Button variant="secondary" onClick={() => setScenarios([])}>Clear Scenarios</Button>
        )}
      </div>

      <Card>
        <form onSubmit={handleRun} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">ROM Size</label>
              <select value={romSize} onChange={(e) => setRomSize(e.target.value as RomSize)}
                className="w-full border rounded-md px-3 py-2 text-sm">
                {ROM_SIZE_OPTIONS.filter((o) => o.value !== 'XXL' && o.value !== 'XXXL').map((o) => (
                  <option key={o.value} value={o.value}>{o.value} — {o.loe}</option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Start</label>
                <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)}
                  className="w-full border rounded-md px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">End</label>
                <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)}
                  className="w-full border rounded-md px-3 py-2 text-sm" />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Target Components *</label>
            <div className="flex flex-wrap gap-2">
              {components.map((c) => (
                <button key={c.id} type="button" onClick={() => toggleComponent(c.id)}
                  className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-colors ${
                    selectedComponentIds.includes(c.id)
                      ? 'bg-blue-100 text-blue-800 border-blue-300'
                      : 'bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100'
                  }`}>
                  {c.name}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tickets to Pause (optional)
            </label>
            <div className="space-y-1.5 max-h-48 overflow-y-auto border rounded-md p-3">
              {tickets.length === 0 ? (
                <p className="text-sm text-gray-400">No active tickets</p>
              ) : (
                tickets.map((t) => (
                  <label key={t.id} className="flex items-center gap-2 text-sm cursor-pointer">
                    <input type="checkbox" checked={pausedTicketIds.includes(t.id)}
                      onChange={() => togglePaused(t.id)} className="rounded" />
                    <span className="flex-1">{t.title}</span>
                    <span className="text-xs text-gray-400">{t.romSize ?? 'no ROM'}</span>
                  </label>
                ))
              )}
            </div>
          </div>

          <Button type="submit" disabled={running || scenarios.length >= 3}>
            {running ? 'Running...' : `Run Scenario (${scenarios.length}/3)`}
          </Button>
        </form>
      </Card>

      <ScenarioComparison scenarios={scenarios} />
    </div>
  );
}
