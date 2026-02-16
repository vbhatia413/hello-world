import { NextRequest } from "next/server";
import { assessFeasibility } from "@/lib/services/feasibility";
import { feasibilityRequestSchema } from "@/lib/validators/feasibility";
import { apiSuccess, apiError } from "@/lib/utils/api-response";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const parsed = feasibilityRequestSchema.safeParse(body);

  if (!parsed.success) {
    return apiError("VALIDATION_ERROR", "Invalid input",
      parsed.error.issues.map((i) => ({ field: i.path.join("."), message: i.message }))
    );
  }

  const result = await assessFeasibility(parsed.data);
  return apiSuccess(result);
}
