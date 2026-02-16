"use client";

import { useState, useEffect, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BandwidthBar } from "@/components/features/bandwidth-bar";
import { DateRangePicker } from "@/components/features/date-range-picker";
import { Badge } from "@/components/ui/badge";
import { format, addMonths } from "date-fns";
import type { BandwidthBreakdown } from "@/types";

export default function DashboardPage() {
  const today = format(new Date(), "yyyy-MM-dd");
  const oneMonthLater = format(addMonths(new Date(), 1), "yyyy-MM-dd");

  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState(oneMonthLater);
  const [data, setData] = useState<BandwidthBreakdown[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchBandwidth = useCallback(async () => {
    if (!startDate || !endDate) return;
    setLoading(true);
    const res = await fetch(
      `/api/dashboard/bandwidth?startDate=${startDate}&endDate=${endDate}`
    );
    const json = await res.json();
    setData(json.data || []);
    setLoading(false);
  }, [startDate, endDate]);

  useEffect(() => {
    fetchBandwidth();
  }, [fetchBandwidth]);

  const overAllocatedCount = data.filter((d) => d.isOverAllocated).length;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold">Bandwidth Dashboard</h2>
        <DateRangePicker
          startDate={startDate}
          endDate={endDate}
          onStartDateChange={setStartDate}
          onEndDateChange={setEndDate}
        />
      </div>

      {overAllocatedCount > 0 && (
        <div className="rounded-md bg-red-50 border border-red-200 p-4 mb-4">
          <p className="text-sm text-red-800 font-medium">
            {overAllocatedCount} team member{overAllocatedCount > 1 ? "s" : ""} over-allocated
          </p>
        </div>
      )}

      {loading ? (
        <div className="text-muted-foreground">Loading bandwidth data...</div>
      ) : data.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          No team members found. Add team members to see bandwidth data.
        </div>
      ) : (
        <div className="space-y-4">
          {data.map((member) => (
            <Card key={member.teamMember.id} className={member.isOverAllocated ? "border-red-300" : ""}>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-base">{member.teamMember.name}</CardTitle>
                    <p className="text-sm text-muted-foreground">{member.teamMember.role}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {member.isOverAllocated && <Badge variant="destructive">Over-allocated</Badge>}
                    <Badge variant="outline">
                      {Math.max(0, member.availableBandwidth)}% available
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <BandwidthBar data={member} />
                {member.ticketAllocations.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {member.ticketAllocations.map((ta) => (
                      <Badge key={ta.ciTicket.id} variant="secondary" className="text-xs">
                        {ta.ciTicket.title}: {ta.allocationPercentage}%
                      </Badge>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
