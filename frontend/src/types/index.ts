export type ProficiencyLevel = 'EXPERT' | 'INTERMEDIATE' | 'BEGINNER';
export type TicketStatus = 'OPEN' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
export type RomSize = 'XS' | 'S' | 'M' | 'ML' | 'L' | 'XL' | 'XXL' | 'XXXL';
export type ComplexityFlag =
  | 'MULTIPLE_SERVICES'
  | 'MULTIPLE_GROUPS'
  | 'NEW_COMPONENT'
  | 'NEEDS_DESIGN_ARCHITECTURE'
  | 'E2E_CUSTOMER_TESTING';

export const ROM_SIZE_OPTIONS: { value: RomSize; label: string; loe: string; elapsed: string }[] = [
  { value: 'XS',   label: 'XS',   loe: '0–10 days / ≤2 wks',   elapsed: '1–3 wks' },
  { value: 'S',    label: 'S',    loe: '10–20 days / 2–4 wks',  elapsed: '3–6 wks' },
  { value: 'M',    label: 'M',    loe: '20–40 days / 4–8 wks',  elapsed: '6–12 wks' },
  { value: 'ML',   label: 'ML',   loe: '40–70 days / 8–14 wks', elapsed: '6–12 wks (varies)' },
  { value: 'L',    label: 'L',    loe: '70–120 days / 14–24 wks', elapsed: 'Varies' },
  { value: 'XL',   label: 'XL',   loe: '120–190 days / 24–38 wks', elapsed: 'Varies' },
  { value: 'XXL',  label: 'XXL ⚠', loe: '190–384 days / 38–78 wks', elapsed: 'Must phase' },
  { value: 'XXXL', label: 'XXXL ⚠', loe: '385+ days / >78 wks', elapsed: 'Must phase' },
];

export const COMPLEXITY_FLAG_LABELS: Record<ComplexityFlag, string> = {
  MULTIPLE_SERVICES: 'Multiple services or products involved',
  MULTIPLE_GROUPS: 'Multiple groups on same service',
  NEW_COMPONENT: 'Brand-new service or component',
  NEEDS_DESIGN_ARCHITECTURE: 'Design/architecture work required',
  E2E_CUSTOMER_TESTING: 'End-to-end customer testing required',
};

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

export interface TicketCategory {
  id: string;
  name: string;
  description: string | null;
}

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

export type LeadershipRoleType = 'TECHNICAL_LEAD' | 'SCRUM_LEAD';

export const LEADERSHIP_ROLE_LABELS: Record<LeadershipRoleType, string> = {
  TECHNICAL_LEAD: 'Technical Lead',
  SCRUM_LEAD: 'Scrum Lead / Master',
};

export interface LeadershipRoleData {
  id: string;
  roleType: LeadershipRoleType;
  label: string;
  capacityPercentage: number;
}

export interface TeamMemberData {
  id: string;
  name: string;
  role: string;
  email: string;
  proficiencies: ProficiencyData[];
  leadershipRoles: LeadershipRoleData[];
  createdAt: string;
  updatedAt: string;
}

export interface CITicketData {
  id: string;
  title: string;
  description: string | null;
  category: TicketCategory | null;
  startDate: string;
  endDate: string;
  status: TicketStatus;
  romSize: RomSize;
  complexityFlags: ComplexityFlag[];
  requiresDecomposition: boolean;
  components: { id: string; name: string }[];
  assignments: {
    id: string;
    teamMember: { id: string; name: string };
    loeDays: number;
    allocationPercentage: number;
    startDate: string;
    endDate: string;
    category: TicketCategory | null;
  }[];
  createdAt: string;
  updatedAt: string;
}

export interface AssignmentResponseData {
  data: {
    id: string;
    teamMember: { id: string; name: string };
    ciTicket: { id: string; title: string };
    loeDays: number;
    allocationPercentage: number;
    startDate: string;
    endDate: string;
    category: TicketCategory | null;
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

// --- Capacity Reserve ---

export interface CapacityReserveData {
  reservePercentage: number;
  updatedAt: string;
}

// --- Dashboard (team-level reserve model) ---

export interface BandwidthData {
  reserve: {
    percentage: number;
    totalTeamCapacity: number;
    reservePool: number;
    assignablePool: number;
  };
  members: MemberBandwidth[];
  totals: {
    totalAssigned: number;
    remainingPool: number;
    isOverCommitted: boolean;
  };
  dateRange: { startDate: string; endDate: string };
  dashWindowDays: number;
}

export interface MemberBandwidth {
  teamMember: { id: string; name: string; role: string };
  ticketAllocations: {
    ciTicket: { id: string; title: string };
    allocationPercentage: number;
    loeDays: number;
    startDate: string;
    endDate: string;
    categoryName: string | null;
  }[];
  totalAllocated: number;
  availableBandwidth: number;
  isOverAllocated: boolean;
  leadershipRoles: { roleType: string; label: string; capacityPercentage: number }[];
  leadershipCapacity: number;
}

// --- ROM Projection ---

export interface RomProjection {
  size: RomSize;
  minLoeDays: number;
  maxLoeDays: number | null;
  minElapsedWeeks: number | null;
  maxElapsedWeeks: number | null;
  requiresDecomposition: boolean;
}

// --- Feasibility ---

export interface FeasibilityResult {
  data: {
    romProjection: RomProjection | null;
    candidates: FeasibilityCandidate[];
    earliestStartDate: string | null;
    capacityGap: CapacityGap | null;
    skillGaps: SkillGap[];
    summary: {
      totalCandidates: number;
      fullMatchCandidates: number;
      partialMatchCandidates: number;
      hasSkillGaps: boolean;
      horizonExceeded: boolean;
    };
  };
}

export interface CapacityGap {
  message: string;
  blockingTickets: { id: string; title: string; allocationImpact: number; endDate: string }[];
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

// --- Scenario Planning ---

export interface ScenarioRequest {
  componentIds: string[];
  romSize: RomSize;
  requestedStartDate: string;
  endDate: string;
  pausedTicketIds: string[];
}

export interface ScenarioResult {
  scenario: {
    pausedTickets: { id: string; title: string; freedCapacity: number }[];
    totalFreedCapacity: number;
  };
  feasibility: FeasibilityResult['data'];
}

export interface ApiError {
  error: {
    code: string;
    message: string;
    details?: { field: string; message: string }[];
  };
}
