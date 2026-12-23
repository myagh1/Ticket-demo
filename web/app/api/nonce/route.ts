import { getAddress, isAddress } from "viem";

import { buildClaimMessage } from "@/lib/claimMessage";
import { clientIp, jsonError, serviceUnavailable } from "@/lib/http";
import { issueNonce } from "@/lib/nonce";
import { checkNonceLimit } from "@/lib/rateLimit";

export async function GET(request: Request) {
  const input = new URL(request.url).searchParams.get("address");
  if (!input || !isAddress(input)) {
    return jsonError(400, "INVALID_ADDRESS", "Enter a valid wallet address.");
  }

  try {
    if (!(await checkNonceLimit(clientIp(request)))) {
      return jsonError(
        429,
        "RATE_LIMITED",
        "Too many requests from your network. Please wait a minute and try again.",
      );
    }

    const address = getAddress(input);
    const nonce = await issueNonce(address);
    return Response.json(
      { nonce, message: buildClaimMessage(address, nonce) },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    return serviceUnavailable("GET /api/nonce failed", error);
  }
}
