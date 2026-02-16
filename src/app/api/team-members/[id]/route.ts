import { NextRequest } from "next/server";
import { getTeamMemberById, updateTeamMember, deleteTeamMember } from "@/lib/services/team-members";
import { updateTeamMemberSchema } from "@/lib/validators/team-member";
import { apiSuccess, apiError } from "@/lib/utils/api-response";

export async function GET(_request: NextRequest, { params }: { params: { id: string } }) {
  const member = await getTeamMemberById(params.id);
  if (!member) {
    return apiError("NOT_FOUND", "Team member not found");
  }
  return apiSuccess(member);
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  const body = await request.json();
  const parsed = updateTeamMemberSchema.safeParse(body);

  if (!parsed.success) {
    return apiError("VALIDATION_ERROR", "Invalid input",
      parsed.error.issues.map((i) => ({ field: i.path.join("."), message: i.message }))
    );
  }

  const result = await updateTeamMember(params.id, parsed.data);
  if ("error" in result && result.error) {
    return apiError(result.error, result.message);
  }

  return apiSuccess(result.data);
}

export async function DELETE(_request: NextRequest, { params }: { params: { id: string } }) {
  const result = await deleteTeamMember(params.id);
  if ("error" in result && result.error) {
    return apiError(result.error, result.message);
  }

  return new Response(null, { status: 204 });
}
