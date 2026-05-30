import { api } from './client';
import { CITicketData, TicketStatus, RomSize, ComplexityFlag } from '../types';

interface CreateCITicketInput {
  title: string;
  description?: string;
  categoryId?: string | null;
  startDate: string;
  endDate: string;
  romSize: RomSize;
  complexityFlags?: ComplexityFlag[];
  componentIds: string[];
}

export const ciTicketApi = {
  list: () => api.get<CITicketData[]>('/api/ci-tickets'),
  get: (id: string) => api.get<CITicketData>(`/api/ci-tickets/${id}`),
  create: (data: CreateCITicketInput) => api.post<CITicketData>('/api/ci-tickets', data),
  update: (id: string, data: Partial<CreateCITicketInput>) => api.put<CITicketData>(`/api/ci-tickets/${id}`, data),
  updateStatus: (id: string, status: TicketStatus) => api.patch<CITicketData>(`/api/ci-tickets/${id}/status`, { status }),
  delete: (id: string) => api.delete(`/api/ci-tickets/${id}`),
};
