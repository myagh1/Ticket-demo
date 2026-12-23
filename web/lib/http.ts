import "server-only";

export function jsonError(status: number, code: string, error: string, extra: object = {}) {
  return Response.json(
    { ok: false, code, error, ...extra },
    { status, headers: { "Cache-Control": "no-store" } },
  );
}

/** Logs the cause on the server and returns a generic message to the visitor. */
export function serviceUnavailable(context: string, cause: unknown) {
  console.error(`${context}: ${cause instanceof Error ? cause.message : "unknown error"}`);
  return jsonError(
    503,
    "SERVICE_UNAVAILABLE",
    "The ticket service is temporarily unavailable. Please try again shortly.",
  );
}

/** The visitor's IP. Vercel sets these headers itself, so clients cannot spoof them there. */
export function clientIp(request: Request): string | undefined {
  return (
    request.headers.get("x-real-ip")?.trim() ||
    request.headers.get("x-forwarded-for")?.split(",")[0].trim() ||
    undefined
  );
}
