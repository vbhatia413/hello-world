import { NextRequest } from "next/server";
import { getCITicketById, updateCITicket, deleteCITicket } from "@/lib/services/ci-tickets";
import { updateCITicketSchema } from "@/lib/validators/ci-ticket";
import { apiSuccess, apiError } from "@/lib/utils/api-response";

export async function GET(_request: NextRequest, { params }: { params: { id: string } }) {
  const ticket = await getCITicketById(params.id);
  if (!ticket) {
    return apiError("NOT_FOUND", "CI ticket not found");
  }
  return apiSuccess(ticket);
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  const body = await request.json();
  const parsed = updateCITicketSchema.safeParse(body);

  if (!parsed.success) {
    return apiError("VALIDATION_ERROR", "Invalid input",
      parsed.error.issues.map((i) => ({ field: i.path.join("."), message: i.message }))
    );
  }

  const result = await updateCITicket(params.id, parsed.data);
  if ("error" in result && result.error) {
    return apiError(result.error, result.message);
  }

  return apiSuccess(result.data);
}

export async function DELETE(_request: NextRequest, { params }: { params: { id: string } }) {
  const result = await deleteCITicket(params.id);
  if ("error" in result && result.error) {
    return apiError(result.error, result.message);
  }

  return new Response(null, { status: 204 });
}
