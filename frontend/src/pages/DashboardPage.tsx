import { useEffect, useState } from 'react';
import Card from '../components/ui/Card';
import BandwidthBar from '../components/features/BandwidthBar';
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
      ) : data?.data.length === 0 ? (
        <div className="text-center py-10 text-gray-500">No team members found</div>
      ) : (
        <div className="space-y-4">
          {data?.data.map((member) => (
            <Card key={member.teamMember.id}>
              <div className="flex justify-between items-center mb-3">
                <div>
                  <h3 className="font-semibold">{member.teamMember.name}</h3>
                  <p className="text-sm text-gray-500">{member.teamMember.role}</p>
                </div>
                <div className={`text-sm font-semibold ${member.isOverAllocated ? 'text-red-600' : 'text-green-600'}`}>
                  {member.isOverAllocated ? 'Over-allocated' : `${member.availableBandwidth}% available`}
                </div>
              </div>
              <BandwidthBar data={member} />
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
