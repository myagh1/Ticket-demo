import { getAddress, isAddress, type Address } from "viem";

import { clientIp, jsonError, serviceUnavailable } from "@/lib/http";
import { checkMintLimits } from "@/lib/rateLimit";
import { explorerTxUrl, mintTicket } from "@/lib/relayer";
import { releaseMintTarget, reserveMintTarget } from "@/lib/sponsorship";
import { verifyTurnstile } from "@/lib/turnstile";

// Leaves room for the receipt wait in lib/relayer.ts.
export const maxDuration = 60;

const EVENT_IDS = [1, 2, 3];
const MAX_TURNSTILE_TOKEN_LENGTH = 2048;

const LIMIT_MESSAGES = {
  wallet: "This wallet has reached its free ticket limit for today. Please try again in 24 hours.",
  ip: "Your network has reached its free ticket limit for today. Please try again in 24 hours.",
};

export async function POST(request: Request) {
  const input = parseMintRequest(await request.json().catch(() => null));
  if ("error" in input) return jsonError(400, input.code, input.error);

  try {
    return await handleMint(input, clientIp(request));
  } catch (error) {
    return serviceUnavailable("POST /api/mint failed", error);
  }
}

async function handleMint(input: MintRequest, ip: string | undefined) {
  const { address, eventId, turnstileToken } = input;

  if (!(await verifyTurnstile(turnstileToken, ip))) {
    return jsonError(403, "TURNSTILE_FAILED", "Human verification failed. Please try again.");
  }

  const exceeded = await checkMintLimits(address, ip);
  if (exceeded) return jsonError(429, "RATE_LIMITED", LIMIT_MESSAGES[exceeded]);

  const target = await reserveMintTarget();
  const { network, remainingSponsoredMints } = target;
  const result = await mintTicket(target, address, eventId);

  if (result.status === "failed") {
    if (!result.mayHaveSpentGas) await releaseMintTarget(target);
    return result.reason === "sold-out"
      ? jsonError(409, "SOLD_OUT", "This event is sold out. Please choose another one.")
      : jsonError(502, "MINT_FAILED", "The ticket could not be minted. Please try again.");
  }

  const { txHash } = result;
  const explorerUrl = explorerTxUrl(network, txHash);

  if (result.status === "reverted") {
    return jsonError(502, "MINT_REVERTED", "The mint transaction failed on-chain.", {
      txHash,
      network,
      explorerUrl,
    });
  }
  if (result.status === "pending") {
    return jsonError(
      504,
      "MINT_PENDING",
      "Your ticket was submitted but is not confirmed yet. Check the transaction before retrying.",
      { txHash, network, explorerUrl },
    );
  }

  return Response.json(
    { ok: true, txHash, network, explorerUrl, eventId, remainingSponsoredMints },
    { headers: { "Cache-Control": "no-store" } },
  );
}

type MintRequest = {
  address: Address;
  eventId: number;
  turnstileToken: string;
};

function parseMintRequest(body: unknown): MintRequest | { code: string; error: string } {
  if (typeof body !== "object" || body === null) {
    return { code: "INVALID_BODY", error: "The request must be a JSON object." };
  }
  const { address, eventId, turnstileToken } = body as Record<string, unknown>;

  if (typeof address !== "string" || !isAddress(address)) {
    return { code: "INVALID_ADDRESS", error: "Enter a valid wallet address." };
  }
  if (typeof eventId !== "number" || !EVENT_IDS.includes(eventId)) {
    return { code: "INVALID_EVENT", error: "Choose event 1, 2, or 3." };
  }
  if (
    typeof turnstileToken !== "string" ||
    turnstileToken.length === 0 ||
    turnstileToken.length > MAX_TURNSTILE_TOKEN_LENGTH
  ) {
    return { code: "MISSING_TURNSTILE", error: "Complete the human verification step." };
  }

  return { address: getAddress(address), eventId, turnstileToken };
}
