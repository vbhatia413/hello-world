import { api } from './client';
import { FeasibilityResult } from '../types';

export const feasibilityApi = {
  assess: (data: { componentIds: string[]; startDate: string; endDate: string; requiredAllocation?: number }) =>
    api.post<FeasibilityResult>('/api/feasibility', data),
};
