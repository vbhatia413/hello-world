import { useEffect, useState } from 'react';
import Card from '../components/ui/Card';
import BandwidthBar from '../components/features/BandwidthBar';
import CapacityReserveBar from '../components/features/CapacityReserveBar';
import CapacityByTicket from '../components/features/CapacityByTicket';
import CapacityByCategory from '../components/features/CapacityByCategory';
import { dashboardApi } from '../api/dashboard';
import { BandwidthData } from '../types';

export default function DashboardPage() {
  const [data, setData] = useState<BandwidthData | null>(null);
  const [startDate, setStartDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [endDate, setEndDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 30);
    return d.toISOString().slice(0, 10);
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    dashboardApi.getBandwidth(startDate, endDate)
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [startDate, endDate]);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Bandwidth Dashboard</h1>
        <div className="flex gap-4 items-center">
          <div>
            <label className="block text-xs text-gray-500">Start Date</label>
            <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)}
              className="border rounded px-2 py-1 text-sm" />
          </div>
          <div>
            <label className="block text-xs text-gray-500">End Date</label>
            <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)}
              className="border rounded px-2 py-1 text-sm" />
          </div>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-10 text-gray-500">Loading...</div>
      ) : !data ? (
        <div className="text-center py-10 text-gray-500">No data available</div>
      ) : (
        <>
          {data.totals.isOverCommitted && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-700 font-semibold">⚠ Team is over-committed</p>
              <p className="text-red-600 text-sm mt-1">
                Total assigned ({data.totals.totalAssigned} days, {Math.round((data.totals.totalAssigned / data.reserve.totalTeamCapacity) * 100)}% of team capacity) exceeds the assignable pool ({data.reserve.assignablePool} days).
                Reduce assignments or lower the capacity reserve.
              </p>
            </div>
          )}

          <Card>
            <CapacityReserveBar
              reserve={data.reserve}
              totals={data.totals}
              memberCount={data.members.length}
            />
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <h2 className="text-sm font-semibold text-gray-700 mb-4">
                Capacity by Category
                <span className="ml-2 text-xs font-normal text-gray-400">({data.dashWindowDays} working day window)</span>
              </h2>
              <CapacityByCategory
                members={data.members}
                totalTeamCapacity={data.reserve.totalTeamCapacity}
                dashWindowDays={data.dashWindowDays}
              />
            </Card>
            <Card>
              <h2 className="text-sm font-semibold text-gray-700 mb-4">
                Capacity by CI Ticket
                <span className="ml-2 text-xs font-normal text-gray-400">({data.dashWindowDays} working day window)</span>
              </h2>
              <CapacityByTicket
                members={data.members}
                totalTeamCapacity={data.reserve.totalTeamCapacity}
                dashWindowDays={data.dashWindowDays}
              />
            </Card>
          </div>

          {data.members.length === 0 ? (
            <div className="text-center py-10 text-gray-500">No team members found</div>
          ) : (
            <div className="space-y-4">
              {data.members.map((member) => (
                <Card key={member.teamMember.id}>
                  <div className="flex justify-between items-center mb-3">
                    <div>
                      <h3 className="font-semibold">{member.teamMember.name}</h3>
                      <p className="text-sm text-gray-500">{member.teamMember.role}</p>
                    </div>
                    <div className={`text-sm font-semibold ${member.isOverAllocated ? 'text-red-600' : 'text-green-600'}`}>
                      {member.isOverAllocated
                        ? 'Over-allocated'
                        : `${member.availableBandwidth}% available (${Math.round(member.availableBandwidth * data.dashWindowDays / 100)} days)`}
                    </div>
                  </div>
                  <BandwidthBar data={member} />
                </Card>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
