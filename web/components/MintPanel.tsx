"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useConnectModal } from "@rainbow-me/rainbowkit";
import { motion } from "framer-motion";
import { Check, Loader2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useState } from "react";
import {
  BaseError,
  UserRejectedRequestError,
  type Address,
  type EIP1193Provider,
  type Hash,
} from "viem";
import { useAccount, useSignMessage } from "wagmi";

import { AddToWalletButton } from "@/components/AddToWalletButton";
import { MobileMetaMaskLink } from "@/components/MobileMetaMaskLink";
import { Turnstile } from "@/components/Turnstile";
import { ExplorerLink, primaryButton, secondaryButton } from "@/components/ui";
import { STATUS_QUERY_KEY, useStatus } from "@/hooks/useStatus";
import { EVENTS, type TicketEvent } from "@/lib/events";
import { NETWORKS, shortHex, txUrl } from "@/lib/networks";
import type { NetworkName } from "@/lib/sponsorship";

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

type Receipt = { txHash: Hash; network: NetworkName };

type MintState =
  | { step: "idle" }
  | { step: "verifying" }
  | { step: "sponsoring" }
  | { step: "confirmed"; receipt: Receipt; event: TicketEvent }
  | ({ step: "error" } & Failure);

/** An error whose message is safe and useful to show the visitor. */
class MintError extends Error {
  constructor(
    message: string,
    readonly receipt?: Receipt,
  ) {
    super(message);
  }
}

async function readJson(response: Response) {
  const body = await response.json().catch(() => null);
  if (response.ok && body) return body;

  const receipt = body?.txHash ? { txHash: body.txHash, network: body.network } : undefined;
  throw new MintError(body?.error ?? "The server hit a problem. Please try again shortly.", receipt);
}

/** fetch rejects with a bare TypeError when offline, so name the failure where it happens. */
async function request(url: string, offlineMessage: string, init?: RequestInit) {
  try {
    return await fetch(url, init);
  } catch {
    throw new MintError(offlineMessage);
  }
}

/** The wallet's own explanation, so a failure can be diagnosed from the screen. */
function reason(error: unknown): string {
  if (error instanceof BaseError) {
    return [error.shortMessage, error.details].filter(Boolean).join(" — ");
  }
  // Wallet providers can also throw plain { code, message } objects.
  return (error as { message?: string } | null)?.message ?? String(error);
}

/** True when the error, or anything that caused it, carries this EIP-1193 or JSON-RPC code. */
function hasCode(error: unknown, code: number): boolean {
  const matches = (e: unknown) => (e as { code?: unknown } | null)?.code === code;
  return error instanceof BaseError ? error.walk(matches) !== null : matches(error);
}

type Failure = { message: string; detail?: string; receipt?: Receipt };

function describe(error: unknown): Failure {
  if (error instanceof MintError) return { message: error.message, receipt: error.receipt };

  const rejected =
    error instanceof BaseError && error.walk((e) => e instanceof UserRejectedRequestError);
  if (rejected || hasCode(error, 4001)) {
    return { message: "Signature cancelled. Nothing was minted — try again whenever you're ready." };
  }
  if (hasCode(error, 4100)) {
    return {
      message:
        "Your wallet hasn't authorized this site for this account. Disconnect from the wallet menu, connect again, and select this account.",
      detail: reason(error),
    };
  }
  if (hasCode(error, -32002)) {
    return {
      message:
        "Your wallet already has a request waiting. Open MetaMask, approve or dismiss it, then try again.",
    };
  }
  if (error instanceof Error && error.name === "ConnectorAccountNotFoundError") {
    return {
      message:
        "The account selected in your wallet isn't the one connected here. Switch accounts or reconnect, then try again.",
      detail: reason(error),
    };
  }
  return { message: "Your wallet couldn't complete the request.", detail: reason(error) };
}

export function MintPanel() {
  const [selected, setSelected] = useState<TicketEvent>(EVENTS[0]);
  const [state, setState] = useState<MintState>({ step: "idle" });
  const [token, setToken] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const { address, connector, status: walletStatus } = useAccount();
  // While wagmi restores a session, the address can appear before the connector can sign.
  const walletReady = walletStatus === "connected" && typeof connector?.getChainId === "function";
  const { openConnectModal } = useConnectModal();
  const { signMessageAsync } = useSignMessage();
  const { data: status } = useStatus();
  const queryClient = useQueryClient();
  const onToken = useCallback((value: string | null) => setToken(value), []);

  const busy = state.step === "verifying" || state.step === "sponsoring";

  /**
   * A wallet can report an account as connected yet refuse to sign with it (error 4100). Asking
   * for permission again reopens the wallet's account picker, then signing is retried once.
   */
  async function sign(account: Address, message: string) {
    const request = () => signMessageAsync({ account, connector, message });
    try {
      return await request();
    } catch (error) {
      if (!connector || !hasCode(error, 4100)) throw error;
      const provider = (await connector.getProvider()) as EIP1193Provider;
      await provider.request({
        method: "wallet_requestPermissions",
        params: [{ eth_accounts: {} }],
      });
      return request();
    }
  }

  async function mint() {
    if (!address || !token || !walletReady) return;
    const event = selected;
    try {
      setState({ step: "verifying" });
      const { nonce, message } = await readJson(
        await request(
          `/api/nonce?address=${address}`,
          "We couldn't reach the server. Check your connection and try again.",
        ),
      );
      const signature = await sign(address, message);

      setState({ step: "sponsoring" });
      const result = await readJson(
        await request(
          "/api/mint",
          "The connection dropped while minting. Check My Tickets before trying again.",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              address,
              eventId: event.id,
              signature,
              nonce,
              turnstileToken: token,
            }),
          },
        ),
      );
      setState({
        step: "confirmed",
        event,
        receipt: { txHash: result.txHash, network: result.network },
      });
    } catch (error) {
      console.warn("Mint failed:", error);
      setState({ step: "error", ...describe(error) });
    } finally {
      // Turnstile tokens are single-use, and the remaining count may have changed.
      setAttempt((value) => value + 1);
      void queryClient.invalidateQueries({ queryKey: STATUS_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: ["readContracts"] });
    }
  }

  const network =
    state.step === "confirmed" ? state.receipt.network : (status?.activeNetwork ?? "base-sepolia");

  return (
    <div className="mt-10 grid gap-8 lg:grid-cols-[1.4fr_1fr]">
      <fieldset disabled={busy} className="grid min-w-0 gap-4 sm:grid-cols-3 lg:grid-cols-1">
        <legend className="sr-only">Choose an event</legend>
        {EVENTS.map((event) => (
          <motion.label
            key={event.id}
            whileTap={{ scale: 0.99 }}
            className="flex cursor-pointer flex-col gap-4 rounded-2xl border border-line bg-white p-4 transition-colors has-checked:border-accent has-checked:ring-1 has-checked:ring-accent has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent lg:flex-row lg:items-center"
          >
            <input
              type="radio"
              name="event"
              className="sr-only"
              checked={selected.id === event.id}
              onChange={() => setSelected(event)}
            />
            <Image
              src={event.image}
              alt=""
              width={1200}
              height={630}
              sizes="(min-width: 1024px) 240px, (min-width: 640px) 33vw, 100vw"
              className="rounded-lg border border-line lg:w-60"
            />
            <span className="min-w-0">
              <span className="block text-xs font-medium text-accent">{event.pass}</span>
              <span className="mt-1 block font-semibold">
                {event.name} — {event.subtitle}
              </span>
              <span className="mt-1 block text-sm text-muted">{event.date}</span>
              <span className="block text-sm text-muted">{event.venue}</span>
            </span>
          </motion.label>
        ))}
      </fieldset>

      <div className="h-fit min-w-0 space-y-5 rounded-2xl border border-line bg-white p-4 sm:p-6 lg:sticky lg:top-24">
        {state.step !== "idle" && state.step !== "error" && (
          <Stepper step={state.step} network={network} />
        )}

        {state.step === "confirmed" ? (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
            <h2 className="text-lg font-semibold">Your ticket is on-chain</h2>
            <p className="mt-1 text-sm text-muted">
              {state.event.name} — {state.event.subtitle}
            </p>
            <p className="mt-3 text-sm">
              <ExplorerLink href={txUrl(state.receipt.network, state.receipt.txHash)}>
                <span className="font-mono">{shortHex(state.receipt.txHash, 8)}</span>
              </ExplorerLink>
            </p>
            <div className="mt-5">
              <AddToWalletButton
                key={state.receipt.txHash}
                network={state.receipt.network}
                tokenId={state.event.id}
              />
            </div>
            <div className="mt-3 flex flex-wrap gap-3">
              <Link href={`/tickets?network=${state.receipt.network}`} className={primaryButton}>
                View in My Tickets
              </Link>
              <button
                type="button"
                onClick={() => setState({ step: "idle" })}
                className={secondaryButton}
              >
                Mint another
              </button>
            </div>
          </motion.div>
        ) : (
          <>
            <div>
              <p className="text-sm text-muted">Selected</p>
              <p className="font-semibold">
                {selected.name} — {selected.subtitle}
              </p>
              <p className="mt-1 text-sm text-muted">Mint fee: free. Gas is sponsored.</p>
            </div>

            {SITE_KEY ? (
              <Turnstile key={attempt} siteKey={SITE_KEY} onToken={onToken} />
            ) : (
              <p className="text-sm text-red-700">
                Minting is unavailable: human verification is not configured.
              </p>
            )}

            {address ? (
              <button
                type="button"
                onClick={mint}
                disabled={busy || !token || !walletReady}
                className={`${primaryButton} w-full`}
              >
                {busy && <Loader2 className="size-4 animate-spin" aria-hidden />}
                {busy ? "Minting…" : walletReady ? "Mint Free Ticket" : "Connecting wallet…"}
              </button>
            ) : (
              <button type="button" onClick={openConnectModal} className={`${primaryButton} w-full`}>
                Connect wallet to mint
              </button>
            )}

            <MobileMetaMaskLink />

            {state.step === "verifying" && (
              <p className="text-sm text-muted">
                Confirm the signature in your wallet. It costs no gas.
              </p>
            )}

            {state.step === "error" && (
              <div role="alert" className="rounded-lg border border-line bg-canvas p-4 text-sm">
                <p>{state.message}</p>
                {state.detail && (
                  <p className="mt-2 font-mono text-xs break-words text-muted">{state.detail}</p>
                )}
                {state.receipt && (
                  <p className="mt-2">
                    <ExplorerLink href={txUrl(state.receipt.network, state.receipt.txHash)}>
                      Check the transaction
                    </ExplorerLink>
                  </p>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function Stepper({
  step,
  network,
}: {
  step: "verifying" | "sponsoring" | "confirmed";
  network: NetworkName;
}) {
  const labels = ["Verifying", "Sponsoring Gas", `Confirmed on ${NETWORKS[network].short}`];
  const current = { verifying: 0, sponsoring: 1, confirmed: 3 }[step];

  return (
    <ol className="space-y-3" aria-live="polite">
      {labels.map((label, index) => (
        <li
          key={label}
          aria-current={index === current ? "step" : undefined}
          className={`flex items-center gap-3 text-sm ${index <= current ? "text-ink" : "text-muted"}`}
        >
          <span
            className={`grid size-6 place-items-center rounded-full border text-xs ${index < current ? "border-accent bg-accent text-white" : index === current ? "border-accent text-accent" : "border-line"}`}
          >
            {index < current ? (
              <Check className="size-3.5" aria-hidden />
            ) : index === current ? (
              <Loader2 className="size-3.5 animate-spin" aria-hidden />
            ) : (
              index + 1
            )}
          </span>
          {label}
        </li>
      ))}
    </ol>
  );
}
