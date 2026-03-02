import { api } from './client';
import { CapacityReserveData } from '../types';

export const capacityReserveApi = {
  get: () => api.get<CapacityReserveData>('/api/capacity-reserve'),
  update: (reservePercentage: number) =>
    api.put<CapacityReserveData>('/api/capacity-reserve', { reservePercentage }),
};
