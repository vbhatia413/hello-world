import { NextRequest } from "next/server";
import { listCITickets, createCITicket } from "@/lib/services/ci-tickets";
import { createCITicketSchema } from "@/lib/validators/ci-ticket";
import { apiSuccess, apiError } from "@/lib/utils/api-response";

export async function GET() {
  const data = await listCITickets();
  return apiSuccess(data);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const parsed = createCITicketSchema.safeParse(body);

  if (!parsed.success) {
    return apiError("VALIDATION_ERROR", "Invalid input",
      parsed.error.issues.map((i) => ({ field: i.path.join("."), message: i.message }))
    );
  }

  const result = await createCITicket(parsed.data);
  return apiSuccess(result.data, 201);
}
