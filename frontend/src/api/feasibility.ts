import { api } from './client';
import { FeasibilityResult, RomSize } from '../types';

export const feasibilityApi = {
  assess: (data: {
    componentIds: string[];
    startDate: string;
    endDate: string;
    requiredAllocation?: number;
    romSize?: RomSize;
  }) => api.post<FeasibilityResult>('/api/feasibility', data),
};
