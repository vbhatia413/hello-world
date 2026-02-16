import { NextRequest } from "next/server";
import { transitionTicketStatus } from "@/lib/services/ci-tickets";
import { statusTransitionSchema } from "@/lib/validators/ci-ticket";
import { apiSuccess, apiError } from "@/lib/utils/api-response";

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  const body = await request.json();
  const parsed = statusTransitionSchema.safeParse(body);

  if (!parsed.success) {
    return apiError("VALIDATION_ERROR", "Invalid input",
      parsed.error.issues.map((i) => ({ field: i.path.join("."), message: i.message }))
    );
  }

  const result = await transitionTicketStatus(params.id, parsed.data.status);
  if ("error" in result && result.error) {
    const code = result.error === "NOT_FOUND" ? "NOT_FOUND" : "VALIDATION_ERROR";
    return apiError(code, result.message);
  }

  return apiSuccess(result.data);
}
