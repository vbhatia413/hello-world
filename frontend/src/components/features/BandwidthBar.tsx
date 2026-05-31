import { MemberBandwidth } from '../../types';

export default function BandwidthBar({ data }: { data: MemberBandwidth }) {
  const { ticketAllocations, totalAllocated, availableBandwidth, isOverAllocated,
          leadershipRoles = [], leadershipCapacity = 0 } = data;
  const available = Math.max(availableBandwidth, 0);
  const effectiveCapacity = 100 - leadershipCapacity;

  return (
    <div className="space-y-2">
      {/* Stacked bar: leadership overhead | ticket allocations | available */}
      <div className="flex h-6 rounded-full overflow-hidden bg-gray-200">
        {leadershipCapacity > 0 && (
          <div
            className="bg-violet-400 flex items-center justify-center text-xs text-white"
            style={{ width: `${leadershipCapacity}%` }}
            title={leadershipRoles.map((lr) => `${lr.label}: ${lr.capacityPercentage}%`).join(', ')}
          >
            {leadershipCapacity >= 10 && `${leadershipCapacity}%`}
          </div>
        )}
        {totalAllocated > 0 && (
          <div
            className="bg-blue-500 flex items-center justify-center text-xs text-white"
            style={{ width: `${Math.min(totalAllocated, effectiveCapacity)}%` }}
            title={`Tickets: ${totalAllocated}%`}
          >
            {totalAllocated >= 10 && `${totalAllocated}%`}
          </div>
        )}
        {available > 0 && !isOverAllocated && (
          <div
            className="bg-green-400 flex items-center justify-center text-xs text-white"
            style={{ width: `${available}%` }}
            title={`Available: ${available}%`}
          >
            {available >= 10 && `${available}%`}
          </div>
        )}
        {isOverAllocated && (
          <div
            className="bg-red-400"
            style={{ width: `${Math.min(totalAllocated - effectiveCapacity, 100 - leadershipCapacity)}%` }}
            title="Over-allocated"
          />
        )}
      </div>

      <div className="flex justify-between text-xs text-gray-500">
        <span className="flex gap-3">
          {leadershipCapacity > 0 && (
            <span className="flex items-center gap-1">
              <span className="inline-block w-2 h-2 rounded-full bg-violet-400" />
              Leadership: {leadershipCapacity}%
            </span>
          )}
          <span className="flex items-center gap-1">
            <span className="inline-block w-2 h-2 rounded-full bg-blue-500" />
            Tickets: {totalAllocated}%
          </span>
        </span>
        <span className={isOverAllocated ? 'text-red-600 font-semibold' : 'text-green-600'}>
          {isOverAllocated
            ? `Over by ${totalAllocated - effectiveCapacity}%`
            : `Available: ${available}%`}
        </span>
      </div>

      {leadershipRoles.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {leadershipRoles.map((lr) => (
            <span key={lr.roleType} className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs bg-violet-50 text-violet-700 border border-violet-200">
              {lr.label} · {lr.capacityPercentage}%
            </span>
          ))}
        </div>
      )}

      {ticketAllocations.length > 0 && (
        <div className="text-xs text-gray-500 space-y-0.5">
          {ticketAllocations.map((ta) => (
            <div key={ta.ciTicket.id + ta.categoryName} className="flex items-center gap-1.5">
              <span>{ta.ciTicket.title}: {ta.loeDays} day{ta.loeDays !== 1 ? 's' : ''}</span>
              {ta.categoryName && (
                <span className="inline-block px-1.5 py-0 bg-blue-50 text-blue-600 border border-blue-200 rounded-full text-xs leading-4">
                  {ta.categoryName}
                </span>
              )}
              <span className="text-gray-400">({ta.startDate} → {ta.endDate})</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
