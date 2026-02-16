import { z } from "zod";

const dateStringSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be in YYYY-MM-DD format");

export const feasibilityRequestSchema = z
  .object({
    componentIds: z.array(z.string().min(1)).min(1, "At least one component is required"),
    startDate: dateStringSchema,
    endDate: dateStringSchema,
    requiredAllocation: z.number().int().min(1).max(100).default(100),
  })
  .refine((data) => data.endDate >= data.startDate, {
    message: "End date must be on or after start date",
    path: ["endDate"],
  });

export type FeasibilityRequest = z.infer<typeof feasibilityRequestSchema>;
