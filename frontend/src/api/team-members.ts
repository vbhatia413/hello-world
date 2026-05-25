import { api } from './client';
import { TeamMemberData, ProficiencyLevel } from '../types';

interface CreateTeamMemberInput {
  name: string;
  role: string;
  email: string;
  proficiencies?: { componentId: string; level: ProficiencyLevel }[];
  leadershipRoles?: { roleType: string; capacityPercentage: number }[];
}

export const teamMemberApi = {
  list: () => api.get<TeamMemberData[]>('/api/team-members'),
  get: (id: string) => api.get<TeamMemberData>(`/api/team-members/${id}`),
  create: (data: CreateTeamMemberInput) => api.post<TeamMemberData>('/api/team-members', data),
  update: (id: string, data: Partial<CreateTeamMemberInput>) => api.put<TeamMemberData>(`/api/team-members/${id}`, data),
  delete: (id: string) => api.delete(`/api/team-members/${id}`),
};
