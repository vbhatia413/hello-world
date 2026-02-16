import { NextRequest } from "next/server";
import { listComponents, createComponent } from "@/lib/services/components";
import { createComponentSchema } from "@/lib/validators/component";
import { apiSuccess, apiError } from "@/lib/utils/api-response";

export async function GET() {
  const data = await listComponents();
  return apiSuccess(data);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const parsed = createComponentSchema.safeParse(body);

  if (!parsed.success) {
    return apiError("VALIDATION_ERROR", "Invalid input",
      parsed.error.issues.map((i) => ({ field: i.path.join("."), message: i.message }))
    );
  }

  const result = await createComponent(parsed.data);
  if ("error" in result && result.error) {
    return apiError(result.error, result.message);
  }

  return apiSuccess(result.data, 201);
}
