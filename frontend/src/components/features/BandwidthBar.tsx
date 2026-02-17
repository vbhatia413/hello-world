import { MemberBandwidth } from '../../types';

export default function BandwidthBar({ data }: { data: MemberBandwidth }) {
  const { housekeepingAllocation, ticketAllocations, totalAllocated, availableBandwidth, isOverAllocated } = data;
  const ticketTotal = ticketAllocations.reduce((sum, a) => sum + a.allocationPercentage, 0);
  const available = Math.max(availableBandwidth, 0);

  return (
    <div className="space-y-2">
      <div className="flex h-6 rounded-full overflow-hidden bg-gray-200">
        {housekeepingAllocation > 0 && (
          <div
            className="bg-gray-400 flex items-center justify-center text-xs text-white"
            style={{ width: `${Math.min(housekeepingAllocation, 100)}%` }}
            title={`Housekeeping: ${housekeepingAllocation}%`}
          >
            {housekeepingAllocation >= 10 && `${housekeepingAllocation}%`}
          </div>
        )}
        {ticketTotal > 0 && (
          <div
            className="bg-blue-500 flex items-center justify-center text-xs text-white"
            style={{ width: `${Math.min(ticketTotal, 100 - housekeepingAllocation)}%` }}
            title={`Tickets: ${ticketTotal}%`}
          >
            {ticketTotal >= 10 && `${ticketTotal}%`}
          </div>
        )}
        {available > 0 && (
          <div
            className="bg-green-400 flex items-center justify-center text-xs text-white"
            style={{ width: `${available}%` }}
            title={`Available: ${available}%`}
          >
            {available >= 10 && `${available}%`}
          </div>
        )}
      </div>
      <div className="flex justify-between text-xs text-gray-500">
        <span>Housekeeping: {housekeepingAllocation}%</span>
        <span>Tickets: {ticketTotal}%</span>
        <span className={isOverAllocated ? 'text-red-600 font-semibold' : ''}>
          {isOverAllocated ? `Over-allocated by ${totalAllocated - 100}%` : `Available: ${availableBandwidth}%`}
        </span>
      </div>
      {ticketAllocations.length > 0 && (
        <div className="text-xs text-gray-500 space-y-0.5">
          {ticketAllocations.map((ta) => (
            <div key={ta.ciTicket.id}>
              {ta.ciTicket.title}: {ta.allocationPercentage}% ({ta.startDate} to {ta.endDate})
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
