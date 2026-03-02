import { BandwidthData } from '../../types';

interface Props {
  reserve: BandwidthData['reserve'];
  totals: BandwidthData['totals'];
  memberCount: number;
}

export default function CapacityReserveBar({ reserve, totals, memberCount }: Props) {
  const { totalTeamCapacity, reservePool, assignablePool } = reserve;
  const { totalAssigned, remainingPool, isOverCommitted } = totals;

  const reservePct = totalTeamCapacity > 0 ? (reservePool / totalTeamCapacity) * 100 : 0;
  const assignedPct = totalTeamCapacity > 0 ? (Math.min(totalAssigned, assignablePool) / totalTeamCapacity) * 100 : 0;
  const overflowPct = isOverCommitted
    ? ((totalAssigned - assignablePool) / totalTeamCapacity) * 100
    : 0;
  const availablePct = totalTeamCapacity > 0 ? (Math.max(remainingPool, 0) / totalTeamCapacity) * 100 : 0;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium text-gray-700">Team Capacity ({memberCount} members)</span>
        {isOverCommitted && (
          <span className="text-red-600 font-semibold text-xs">
            ⚠ Over-committed by {totalAssigned - assignablePool}%
          </span>
        )}
      </div>
      <div className="flex h-7 rounded-lg overflow-hidden bg-gray-100 border border-gray-200">
        {reservePct > 0 && (
          <div
            className="bg-gray-400 flex items-center justify-center text-xs text-white font-medium"
            style={{ width: `${reservePct}%` }}
            title={`Reserve: ${reservePool}%`}
          >
            {reservePct >= 8 && `${reserve.percentage}% reserve`}
          </div>
        )}
        {assignedPct > 0 && (
          <div
            className="bg-blue-500 flex items-center justify-center text-xs text-white font-medium"
            style={{ width: `${assignedPct}%` }}
            title={`Assigned: ${Math.min(totalAssigned, assignablePool)}%`}
          >
            {assignedPct >= 8 && `${Math.min(totalAssigned, assignablePool)}%`}
          </div>
        )}
        {overflowPct > 0 && (
          <div
            className="bg-red-500 flex items-center justify-center text-xs text-white font-medium"
            style={{ width: `${overflowPct}%` }}
            title={`Over-committed: ${totalAssigned - assignablePool}%`}
          >
            {overflowPct >= 5 && `+${totalAssigned - assignablePool}%`}
          </div>
        )}
        {availablePct > 0 && (
          <div
            className="bg-green-400 flex items-center justify-center text-xs text-white font-medium"
            style={{ width: `${availablePct}%` }}
            title={`Available: ${remainingPool}%`}
          >
            {availablePct >= 8 && `${remainingPool}%`}
          </div>
        )}
      </div>
      <div className="flex gap-6 text-xs text-gray-500">
        <span><span className="inline-block w-2.5 h-2.5 rounded bg-gray-400 mr-1" />Reserve: {reservePool}%</span>
        <span><span className="inline-block w-2.5 h-2.5 rounded bg-blue-500 mr-1" />Assigned: {totalAssigned}%</span>
        <span className={isOverCommitted ? 'text-red-600 font-semibold' : ''}>
          <span className={`inline-block w-2.5 h-2.5 rounded mr-1 ${isOverCommitted ? 'bg-red-500' : 'bg-green-400'}`} />
          {isOverCommitted ? `Over by: ${totalAssigned - assignablePool}%` : `Available: ${remainingPool}%`}
        </span>
        <span className="ml-auto text-gray-400">Total capacity: {totalTeamCapacity}%</span>
      </div>
    </div>
  );
}
