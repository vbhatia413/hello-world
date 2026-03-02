import Badge from '../ui/Badge';
import Card from '../ui/Card';
import { FeasibilityResult } from '../../types';

export default function FeasibilityResults({ result }: { result: FeasibilityResult }) {
  const { romProjection, candidates, earliestStartDate, capacityGap, skillGaps, summary } = result.data;

  return (
    <div className="space-y-4">
      {romProjection && (
        <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-4">
          <h3 className="font-semibold text-indigo-800 mb-2">ROM Projection — {romProjection.size}</h3>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <span className="text-indigo-600 font-medium">LOE Range: </span>
              <span className="text-indigo-800">
                {romProjection.minLoeDays}–{romProjection.maxLoeDays ?? '∞'} days
              </span>
            </div>
            {(romProjection.minElapsedWeeks || romProjection.maxElapsedWeeks) && (
              <div>
                <span className="text-indigo-600 font-medium">Elapsed: </span>
                <span className="text-indigo-800">
                  {romProjection.minElapsedWeeks ?? '?'}–{romProjection.maxElapsedWeeks ?? '∞'} wks
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="text-center !p-4">
          <div className="text-2xl font-bold">{summary.totalCandidates}</div>
          <div className="text-xs text-gray-500">Total Candidates</div>
        </Card>
        <Card className="text-center !p-4">
          <div className="text-2xl font-bold text-green-600">{summary.fullMatchCandidates}</div>
          <div className="text-xs text-gray-500">Full Match</div>
        </Card>
        <Card className="text-center !p-4">
          <div className="text-2xl font-bold text-yellow-600">{summary.partialMatchCandidates}</div>
          <div className="text-xs text-gray-500">Partial Match</div>
        </Card>
        <Card className="text-center !p-4">
          <div className="text-2xl font-bold">{summary.hasSkillGaps ? 'Yes' : 'No'}</div>
          <div className="text-xs text-gray-500">Skill Gaps</div>
        </Card>
      </div>

      {earliestStartDate && !summary.horizonExceeded && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm text-blue-800">
          No capacity available now. Earliest start date: <strong>{earliestStartDate}</strong>
        </div>
      )}

      {summary.horizonExceeded && capacityGap && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-sm">
          <p className="text-red-700 font-semibold mb-2">⚠ Horizon Exceeded (180 days)</p>
          <p className="text-red-600 mb-3">{capacityGap.message}</p>
          {capacityGap.blockingTickets.length > 0 && (
            <>
              <p className="text-red-700 font-medium mb-1">Blocking Tickets:</p>
              <ul className="space-y-1">
                {capacityGap.blockingTickets.map((t) => (
                  <li key={t.id} className="text-red-600">
                    {t.title} — {t.allocationImpact}% allocated (ends {t.endDate})
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      )}

      {skillGaps.length > 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-sm text-yellow-800">
          <strong>Skill Gaps:</strong>
          <ul className="mt-1 list-disc list-inside">
            {skillGaps.map((gap) => (
              <li key={gap.component.id}>
                {gap.component.name}
                {gap.closestMatch ? ` (closest: ${gap.closestMatch.teamMember.name} - ${gap.closestMatch.level})` : ' (no team member has this skill)'}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="space-y-3">
        {candidates.map((c) => (
          <Card key={c.teamMember.id} className="!p-4">
            <div className="flex justify-between items-start">
              <div>
                <div className="font-medium">{c.teamMember.name}</div>
                <div className="text-sm text-gray-500">{c.teamMember.role}</div>
              </div>
              <div className="flex gap-2">
                <Badge variant={c.proficiencyMatchScore >= 66.7 ? 'success' : c.proficiencyMatchScore >= 33.3 ? 'warning' : 'muted'}>
                  Match: {c.proficiencyMatchScore}%
                </Badge>
                <Badge variant={c.canTakeFullAllocation ? 'success' : 'destructive'}>
                  Available: {c.availableBandwidth}%
                </Badge>
              </div>
            </div>
            {c.currentAllocations.length > 0 && (
              <div className="mt-2 text-xs text-gray-500">
                Current: {c.currentAllocations.map((a) => `${a.ciTicket.title} (${a.allocationPercentage}%)`).join(', ')}
              </div>
            )}
          </Card>
        ))}
      </div>
    </div>
  );
}
