import { api } from './client';
import { ComponentData } from '../types';

export const componentApi = {
  list: () => api.get<ComponentData[]>('/api/components'),
  create: (data: { name: string; description?: string }) => api.post<ComponentData>('/api/components', data),
  update: (id: string, data: { name?: string; description?: string }) => api.put<ComponentData>(`/api/components/${id}`, data),
  delete: (id: string) => api.delete(`/api/components/${id}`),
};
