import { NextRequest } from "next/server";
import { updateAssignment, deleteAssignment } from "@/lib/services/assignments";
import { updateAssignmentSchema } from "@/lib/validators/assignment";
import { apiError } from "@/lib/utils/api-response";

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  const body = await request.json();
  const parsed = updateAssignmentSchema.safeParse(body);

  if (!parsed.success) {
    return apiError("VALIDATION_ERROR", "Invalid input",
      parsed.error.issues.map((i) => ({ field: i.path.join("."), message: i.message }))
    );
  }

  const result = await updateAssignment(params.id, parsed.data);
  if ("error" in result && result.error) {
    return apiError(result.error, result.message);
  }

  const response: Record<string, unknown> = { data: result.data };
  if (result.warnings && result.warnings.length > 0) {
    response.warnings = result.warnings;
  }

  return new Response(JSON.stringify(response), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
}

export async function DELETE(_request: NextRequest, { params }: { params: { id: string } }) {
  const result = await deleteAssignment(params.id);
  if ("error" in result && result.error) {
    return apiError(result.error, result.message);
  }

  return new Response(null, { status: 204 });
}
