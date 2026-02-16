import { z } from "zod";

export const createComponentSchema = z.object({
  name: z
    .string()
    .min(1, "Name is required")
    .max(100, "Name must be at most 100 characters")
    .trim()
    .refine((val) => val.length > 0, "Name must not be empty or whitespace-only"),
  description: z.string().max(500, "Description must be at most 500 characters").nullable().optional(),
});

export const updateComponentSchema = createComponentSchema.partial().refine(
  (data) => Object.keys(data).length > 0,
  "At least one field must be provided"
);

export type CreateComponentInput = z.infer<typeof createComponentSchema>;
export type UpdateComponentInput = z.infer<typeof updateComponentSchema>;
