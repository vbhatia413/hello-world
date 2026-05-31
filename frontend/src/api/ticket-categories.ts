import { api } from './client';
import { TicketCategory } from '../types';

interface CategoryInput {
  name: string;
  description?: string | null;
}

export const ticketCategoryApi = {
  list: () => api.get<TicketCategory[]>('/api/ticket-categories'),
  get: (id: string) => api.get<TicketCategory>(`/api/ticket-categories/${id}`),
  create: (data: CategoryInput) => api.post<TicketCategory>('/api/ticket-categories', data),
  update: (id: string, data: CategoryInput) => api.put<TicketCategory>(`/api/ticket-categories/${id}`, data),
  delete: (id: string) => api.delete(`/api/ticket-categories/${id}`),
};
