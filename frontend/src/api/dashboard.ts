import { api } from './client';
import { BandwidthData } from '../types';

export const dashboardApi = {
  getBandwidth: (startDate: string, endDate: string) =>
    api.get<BandwidthData>(`/api/dashboard/bandwidth?startDate=${startDate}&endDate=${endDate}`),
};
