import { api } from './client';
import { AssignmentResponseData } from '../types';

export const assignmentApi = {
  create: (data: { teamMemberId: string; ciTicketId: string; allocationPercentage: number }) =>
    api.post<AssignmentResponseData>('/api/assignments', data),
  update: (id: string, data: { allocationPercentage: number }) =>
    api.put<AssignmentResponseData>(`/api/assignments/${id}`, data),
  delete: (id: string) => api.delete(`/api/assignments/${id}`),
};
