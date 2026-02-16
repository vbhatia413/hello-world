import type { BandwidthBreakdown } from "@/types";

export function BandwidthBar({ data }: { data: BandwidthBreakdown }) {
  const housekeepingWidth = Math.min(data.housekeepingAllocation, 100);
  const ticketWidth = Math.min(
    data.ticketAllocations.reduce((sum, t) => sum + t.allocationPercentage, 0),
    100 - housekeepingWidth
  );
  const availableWidth = Math.max(0, 100 - housekeepingWidth - ticketWidth);
  const overflowWidth = data.isOverAllocated ? Math.min(data.totalAllocated - 100, 100) : 0;

  return (
    <div className="w-full">
      <div className="flex h-6 rounded-md overflow-hidden border">
        {housekeepingWidth > 0 && (
          <div
            className="bg-gray-300 flex items-center justify-center text-[10px] font-medium"
            style={{ width: `${housekeepingWidth}%` }}
            title={`Housekeeping: ${data.housekeepingAllocation}%`}
          >
            {housekeepingWidth >= 10 && `${data.housekeepingAllocation}%`}
          </div>
        )}
        {ticketWidth > 0 && (
          <div
            className="bg-blue-400 flex items-center justify-center text-[10px] font-medium text-white"
            style={{ width: `${ticketWidth}%` }}
            title={`Ticket allocations: ${data.ticketAllocations.reduce((s, t) => s + t.allocationPercentage, 0)}%`}
          >
            {ticketWidth >= 10 &&
              `${data.ticketAllocations.reduce((s, t) => s + t.allocationPercentage, 0)}%`}
          </div>
        )}
        {availableWidth > 0 && (
          <div
            className="bg-green-200 flex items-center justify-center text-[10px] font-medium text-green-800"
            style={{ width: `${availableWidth}%` }}
            title={`Available: ${data.availableBandwidth}%`}
          >
            {availableWidth >= 10 && `${Math.max(0, data.availableBandwidth)}%`}
          </div>
        )}
        {overflowWidth > 0 && (
          <div
            className="bg-red-400 flex items-center justify-center text-[10px] font-medium text-white"
            style={{ width: `${overflowWidth}%` }}
            title="Over-allocated!"
          />
        )}
      </div>
      {data.isOverAllocated && (
        <p className="text-xs text-red-600 mt-1">
          Over-allocated by {data.totalAllocated - 100}%
        </p>
      )}
    </div>
  );
}
