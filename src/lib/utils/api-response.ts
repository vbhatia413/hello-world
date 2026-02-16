import { NextResponse } from "next/server";
import type { ApiErrorDetail, ErrorCode } from "@/types";

export function apiError(code: ErrorCode, message: string, details?: ApiErrorDetail[], status?: number) {
  const statusMap: Record<ErrorCode, number> = {
    VALIDATION_ERROR: 400,
    NOT_FOUND: 404,
    CONFLICT: 409,
  };

  return NextResponse.json(
    { error: { code, message, details } },
    { status: status ?? statusMap[code] }
  );
}

export function apiSuccess<T>(data: T, status = 200, warnings?: unknown[]) {
  const body: Record<string, unknown> = { data };
  if (warnings && warnings.length > 0) {
    body.warnings = warnings;
  }
  return NextResponse.json(body, { status });
}
