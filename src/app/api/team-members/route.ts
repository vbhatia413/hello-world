import { NextRequest } from "next/server";
import { listTeamMembers, createTeamMember } from "@/lib/services/team-members";
import { createTeamMemberSchema } from "@/lib/validators/team-member";
import { apiSuccess, apiError } from "@/lib/utils/api-response";

export async function GET() {
  const data = await listTeamMembers();
  return apiSuccess(data);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const parsed = createTeamMemberSchema.safeParse(body);

  if (!parsed.success) {
    return apiError("VALIDATION_ERROR", "Invalid input",
      parsed.error.issues.map((i) => ({ field: i.path.join("."), message: i.message }))
    );
  }

  const result = await createTeamMember(parsed.data);
  if ("error" in result && result.error) {
    return apiError(result.error, result.message);
  }

  return apiSuccess(result.data, 201);
}
