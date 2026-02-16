import { z } from "zod";
import { TICKET_STATUSES } from "@/types";

const dateStringSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be in YYYY-MM-DD format");

export const createCITicketSchema = z
  .object({
    title: z
      .string()
      .min(1, "Title is required")
      .max(200, "Title must be at most 200 characters")
      .trim()
      .refine((val) => val.length > 0, "Title must not be empty"),
    description: z.string().max(2000).nullable().optional(),
    startDate: dateStringSchema,
    endDate: dateStringSchema,
    componentIds: z
      .array(z.string().min(1))
      .min(1, "At least one component is required"),
  })
  .refine((data) => data.endDate >= data.startDate, {
    message: "End date must be on or after start date",
    path: ["endDate"],
  });

export const updateCITicketSchema = z
  .object({
    title: z.string().min(1).max(200).trim().optional(),
    description: z.string().max(2000).nullable().optional(),
    startDate: dateStringSchema.optional(),
    endDate: dateStringSchema.optional(),
    componentIds: z.array(z.string().min(1)).min(1).optional(),
  })
  .refine(
    (data) => {
      if (data.startDate && data.endDate) return data.endDate >= data.startDate;
      return true;
    },
    { message: "End date must be on or after start date", path: ["endDate"] }
  );

export const statusTransitionSchema = z.object({
  status: z.enum(TICKET_STATUSES),
});

export type CreateCITicketInput = z.infer<typeof createCITicketSchema>;
export type UpdateCITicketInput = z.infer<typeof updateCITicketSchema>;
