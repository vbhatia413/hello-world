import { api } from './client';
import { AssignmentResponseData } from '../types';

export const assignmentApi = {
  create: (data: { teamMemberId: string; ciTicketId: string; loeDays: number; startDate: string; endDate: string; categoryId?: string | null }) =>
    api.post<AssignmentResponseData>('/api/assignments', data),
  update: (id: string, data: { loeDays?: number; startDate?: string; endDate?: string; categoryId?: string | null }) =>
    api.put<AssignmentResponseData>(`/api/assignments/${id}`, data),
  delete: (id: string) => api.delete(`/api/assignments/${id}`),
};
