import { z } from "zod";
import { PROFICIENCY_LEVELS } from "@/types";

const proficiencySchema = z.object({
  componentId: z.string().min(1, "Component ID is required"),
  level: z.enum(PROFICIENCY_LEVELS, { message: "Level must be EXPERT, INTERMEDIATE, or BEGINNER" }),
});

export const createTeamMemberSchema = z.object({
  name: z
    .string()
    .min(1, "Name is required")
    .max(200, "Name must be at most 200 characters")
    .trim()
    .refine((val) => val.length > 0, "Name must not be empty or whitespace-only"),
  role: z
    .string()
    .min(1, "Role is required")
    .max(100, "Role must be at most 100 characters")
    .trim(),
  email: z.string().email("Must be a valid email address"),
  housekeepingAllocation: z
    .number()
    .int()
    .min(0, "Housekeeping allocation must be between 0 and 100")
    .max(100, "Housekeeping allocation must be between 0 and 100")
    .default(20),
  proficiencies: z.array(proficiencySchema).optional().default([]),
});

export const updateTeamMemberSchema = z.object({
  name: z.string().min(1).max(200).trim().optional(),
  role: z.string().min(1).max(100).trim().optional(),
  email: z.string().email().optional(),
  housekeepingAllocation: z.number().int().min(0).max(100).optional(),
  proficiencies: z.array(proficiencySchema).optional(),
}).refine(
  (data) => Object.keys(data).length > 0,
  "At least one field must be provided"
);

export type CreateTeamMemberInput = z.infer<typeof createTeamMemberSchema>;
export type UpdateTeamMemberInput = z.infer<typeof updateTeamMemberSchema>;
