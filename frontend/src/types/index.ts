export type ProficiencyLevel = 'EXPERT' | 'INTERMEDIATE' | 'BEGINNER';
export type TicketStatus = 'OPEN' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';

export const PROFICIENCY_WEIGHTS: Record<ProficiencyLevel, number> = {
  EXPERT: 3,
  INTERMEDIATE: 2,
  BEGINNER: 1,
};

export const VALID_STATUS_TRANSITIONS: Record<TicketStatus, TicketStatus[]> = {
  OPEN: ['IN_PROGRESS', 'CANCELLED'],
  IN_PROGRESS: ['COMPLETED', 'CANCELLED'],
  COMPLETED: [],
  CANCELLED: [],
};

export interface ComponentData {
  id: string;
  name: string;
  description: string | null;
  createdAt: string;
}

export interface ProficiencyData {
  id: string;
  component: { id: string; name: string };
  level: ProficiencyLevel;
}

export interface TeamMemberData {
  id: string;
  name: string;
  role: string;
  email: string;
  housekeepingAllocation: number;
  proficiencies: ProficiencyData[];
  createdAt: string;
  updatedAt: string;
}

export interface CITicketData {
  id: string;
  title: string;
  description: string | null;
  startDate: string;
  endDate: string;
  status: TicketStatus;
  components: { id: string; name: string }[];
  assignments: {
    id: string;
    teamMember: { id: string; name: string };
    allocationPercentage: number;
  }[];
  createdAt: string;
  updatedAt: string;
}

export interface AssignmentResponseData {
  data: {
    id: string;
    teamMember: { id: string; name: string };
    ciTicket: { id: string; title: string };
    allocationPercentage: number;
    proficiencyMatchScore: number;
    createdAt: string;
  };
  warnings: ApiWarning[];
}

export interface ApiWarning {
  type: string;
  message: string;
  dateRange?: { start: string; end: string };
  totalAllocation?: number;
}

export interface BandwidthData {
  data: MemberBandwidth[];
  dateRange: { startDate: string; endDate: string };
}

export interface MemberBandwidth {
  teamMember: { id: string; name: string; role: string };
  housekeepingAllocation: number;
  ticketAllocations: {
    ciTicket: { id: string; title: string };
    allocationPercentage: number;
    startDate: string;
    endDate: string;
  }[];
  totalAllocated: number;
  availableBandwidth: number;
  isOverAllocated: boolean;
}

export interface FeasibilityResult {
  data: {
    candidates: FeasibilityCandidate[];
    earliestStartDate: string | null;
    skillGaps: SkillGap[];
    summary: {
      totalCandidates: number;
      fullMatchCandidates: number;
      partialMatchCandidates: number;
      hasSkillGaps: boolean;
    };
  };
}

export interface FeasibilityCandidate {
  teamMember: { id: string; name: string; role: string };
  proficiencyMatchScore: number;
  availableBandwidth: number;
  currentAllocations: {
    ciTicket: { id: string; title: string };
    allocationPercentage: number;
  }[];
  canTakeFullAllocation: boolean;
}

export interface SkillGap {
  component: { id: string; name: string };
  closestMatch: {
    teamMember: { id: string; name: string };
    level: ProficiencyLevel;
  } | null;
}

export interface ApiError {
  error: {
    code: string;
    message: string;
    details?: { field: string; message: string }[];
  };
}
