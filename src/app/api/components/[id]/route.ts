import { NextRequest } from "next/server";
import { getComponentById, updateComponent, deleteComponent } from "@/lib/services/components";
import { updateComponentSchema } from "@/lib/validators/component";
import { apiSuccess, apiError } from "@/lib/utils/api-response";

export async function GET(_request: NextRequest, { params }: { params: { id: string } }) {
  const component = await getComponentById(params.id);
  if (!component) {
    return apiError("NOT_FOUND", "Component not found");
  }
  return apiSuccess(component);
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  const body = await request.json();
  const parsed = updateComponentSchema.safeParse(body);

  if (!parsed.success) {
    return apiError("VALIDATION_ERROR", "Invalid input",
      parsed.error.issues.map((i) => ({ field: i.path.join("."), message: i.message }))
    );
  }

  const result = await updateComponent(params.id, parsed.data);
  if ("error" in result && result.error) {
    return apiError(result.error, result.message);
  }

  return apiSuccess(result.data);
}

export async function DELETE(_request: NextRequest, { params }: { params: { id: string } }) {
  const result = await deleteComponent(params.id);
  if ("error" in result && result.error) {
    return apiError(result.error, result.message);
  }

  return new Response(null, { status: 204 });
}
