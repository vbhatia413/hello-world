import Card from '../ui/Card';
import Badge from '../ui/Badge';
import { ScenarioResult } from '../../types';

interface SavedScenario {
  name: string;
  result: ScenarioResult;
}

interface Props {
  scenarios: SavedScenario[];
}

export default function ScenarioComparison({ scenarios }: Props) {
  if (scenarios.length === 0) return null;

  return (
    <div className="space-y-3">
      <h2 className="font-semibold text-lg">Scenario Comparison</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {scenarios.map((s, idx) => (
          <Card key={idx} className="!p-4 space-y-3">
            <h3 className="font-medium text-gray-800">{s.name}</h3>

            {s.result.scenario.pausedTickets.length > 0 ? (
              <div>
                <p className="text-xs text-gray-500 mb-1">Paused tickets:</p>
                <ul className="space-y-0.5">
                  {s.result.scenario.pausedTickets.map((t) => (
                    <li key={t.id} className="text-xs text-gray-700">
                      {t.title} <span className="text-green-600">+{t.freedCapacity}%</span>
                    </li>
                  ))}
                </ul>
                <p className="text-xs text-green-700 font-medium mt-1">
                  Freed capacity: {s.result.scenario.totalFreedCapacity}%
                </p>
              </div>
            ) : (
              <p className="text-xs text-gray-400">No tickets paused</p>
            )}

            <div className="border-t pt-3">
              {s.result.feasibility.earliestStartDate ? (
                <div>
                  <p className="text-xs text-gray-500">Earliest start:</p>
                  <p className="text-sm font-semibold text-blue-700">{s.result.feasibility.earliestStartDate}</p>
                </div>
              ) : s.result.feasibility.summary.horizonExceeded ? (
                <Badge variant="destructive">Beyond 180-day horizon</Badge>
              ) : (
                <Badge variant="success">Can start now</Badge>
              )}

              <p className="text-xs text-gray-500 mt-2">
                Candidates: {s.result.feasibility.summary.totalCandidates} ·
                Full match: {s.result.feasibility.summary.fullMatchCandidates}
              </p>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
