export const PROFICIENCY_LEVELS = ["EXPERT", "INTERMEDIATE", "BEGINNER"] as const;
export type ProficiencyLevel = (typeof PROFICIENCY_LEVELS)[number];

export const PROFICIENCY_WEIGHTS: Record<ProficiencyLevel, number> = {
  EXPERT: 3,
  INTERMEDIATE: 2,
  BEGINNER: 1,
};

export const TICKET_STATUSES = ["OPEN", "IN_PROGRESS", "COMPLETED", "CANCELLED"] as const;
export type TicketStatus = (typeof TICKET_STATUSES)[number];

export const VALID_STATUS_TRANSITIONS: Record<TicketStatus, TicketStatus[]> = {
  OPEN: ["IN_PROGRESS", "CANCELLED"],
  IN_PROGRESS: ["COMPLETED", "CANCELLED"],
  COMPLETED: [],
  CANCELLED: [],
};

export type ErrorCode = "VALIDATION_ERROR" | "NOT_FOUND" | "CONFLICT";

export interface ApiErrorDetail {
  field?: string;
  message: string;
}

export interface ApiErrorResponse {
  error: {
    code: ErrorCode;
    message: string;
    details?: ApiErrorDetail[];
  };
}

export interface ApiSuccessResponse<T> {
  data: T;
  warnings?: ApiWarning[];
}

export interface ApiWarning {
  type: string;
  message: string;
  dateRange?: { start: string; end: string };
  totalAllocation?: number;
}

export interface TeamMemberWithProficiencies {
  id: string;
  name: string;
  role: string;
  email: string;
  housekeepingAllocation: number;
  proficiencies: {
    id: string;
    component: { id: string; name: string };
    level: ProficiencyLevel;
  }[];
  createdAt: string;
  updatedAt: string;
}

export interface ComponentData {
  id: string;
  name: string;
  description: string | null;
  createdAt: string;
}

export interface CITicketWithDetails {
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

export interface BandwidthBreakdown {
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

export interface FeasibilityResult {
  candidates: FeasibilityCandidate[];
  earliestStartDate: string | null;
  skillGaps: {
    component: { id: string; name: string };
    closestMatch: { teamMember: { id: string; name: string }; level: ProficiencyLevel } | null;
  }[];
  summary: {
    totalCandidates: number;
    fullMatchCandidates: number;
    partialMatchCandidates: number;
    hasSkillGaps: boolean;
  };
}
