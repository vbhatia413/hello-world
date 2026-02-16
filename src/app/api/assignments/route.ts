import { NextRequest } from "next/server";
import { createAssignment } from "@/lib/services/assignments";
import { createAssignmentSchema } from "@/lib/validators/assignment";
import { apiError } from "@/lib/utils/api-response";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const parsed = createAssignmentSchema.safeParse(body);

  if (!parsed.success) {
    return apiError("VALIDATION_ERROR", "Invalid input",
      parsed.error.issues.map((i) => ({ field: i.path.join("."), message: i.message }))
    );
  }

  const result = await createAssignment(parsed.data);
  if ("error" in result && result.error) {
    return apiError(result.error, result.message);
  }

  const response: Record<string, unknown> = { data: result.data };
  if (result.warnings && result.warnings.length > 0) {
    response.warnings = result.warnings;
  }

  return new Response(JSON.stringify(response), {
    status: 201,
    headers: { "Content-Type": "application/json" },
  });
}
