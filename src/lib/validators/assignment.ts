import { z } from "zod";

export const createAssignmentSchema = z.object({
  teamMemberId: z.string().min(1, "Team member ID is required"),
  ciTicketId: z.string().min(1, "CI ticket ID is required"),
  allocationPercentage: z
    .number()
    .int()
    .min(1, "Allocation must be between 1 and 100")
    .max(100, "Allocation must be between 1 and 100"),
});

export const updateAssignmentSchema = z.object({
  allocationPercentage: z
    .number()
    .int()
    .min(1, "Allocation must be between 1 and 100")
    .max(100, "Allocation must be between 1 and 100"),
});

export type CreateAssignmentInput = z.infer<typeof createAssignmentSchema>;
export type UpdateAssignmentInput = z.infer<typeof updateAssignmentSchema>;
