import { connection } from "next/server";

import { serviceUnavailable } from "@/lib/http";
import { getSponsorshipStatus } from "@/lib/sponsorship";

export async function GET() {
  // Without this, the response could be prerendered at build time and never update.
  await connection();

  try {
    return Response.json(await getSponsorshipStatus(), {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    return serviceUnavailable("GET /api/status failed", error);
  }
}
