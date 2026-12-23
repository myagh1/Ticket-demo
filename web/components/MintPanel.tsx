"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useConnectModal } from "@rainbow-me/rainbowkit";
import { motion } from "framer-motion";
import { Check, Loader2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useState } from "react";
import type { Hash } from "viem";
import { useAccount } from "wagmi";

import { AddToWalletButton } from "@/components/AddToWalletButton";
import { MobileMetaMaskLink } from "@/components/MobileMetaMaskLink";
import { Turnstile } from "@/components/Turnstile";
import { ExplorerLink, primaryButton, secondaryButton } from "@/components/ui";
import { STATUS_QUERY_KEY, useStatus } from "@/hooks/useStatus";
import { EVENTS, type TicketEvent } from "@/lib/events";
import { NETWORKS, openseaItemUrl, shortHex, txUrl } from "@/lib/networks";
import type { NetworkName } from "@/lib/sponsorship";

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

type Receipt = { txHash: Hash; network: NetworkName };

type MintState =
  | { step: "idle" }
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

type Failure = { message: string; receipt?: Receipt };

function describe(error: unknown): Failure {
  if (error instanceof MintError) return { message: error.message, receipt: error.receipt };
  return { message: "Something went wrong. Check My Tickets before trying again." };
}

export function MintPanel() {
  const [selected, setSelected] = useState<TicketEvent>(EVENTS[0]);
  const [state, setState] = useState<MintState>({ step: "idle" });
  const [token, setToken] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const { address } = useAccount();
  const { openConnectModal } = useConnectModal();
  const { data: status } = useStatus();
  const queryClient = useQueryClient();
  const onToken = useCallback((value: string | null) => setToken(value), []);

  const busy = state.step === "sponsoring";

  async function mint() {
    if (!address || !token) return;
    const event = selected;
    try {
      setState({ step: "sponsoring" });
      const result = await readJson(
        await request(
          "/api/mint",
          "The connection dropped while minting. Check My Tickets before trying again.",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ address, eventId: event.id, turnstileToken: token }),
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
  const contract = status?.contracts[network];
  const openseaUrl =
    state.step === "confirmed" && contract
      ? openseaItemUrl(network, contract, state.event.id)
      : null;

  return (
    <div className="grid lg:grid-cols-12">
      <fieldset disabled={busy} className="min-w-0 divide-y divide-line border-line lg:col-span-7 lg:border-r">
        <legend className="sr-only">Choose an event</legend>
        {EVENTS.map((event) => (
          <label
            key={event.id}
            className="group relative flex cursor-pointer items-center gap-4 px-5 py-6 transition-colors hover:bg-white has-checked:bg-white has-focus-visible:outline-2 has-focus-visible:-outline-offset-2 has-focus-visible:outline-accent sm:gap-7 sm:px-10 sm:py-8"
          >
            <input
              type="radio"
              name="event"
              className="sr-only"
              checked={selected.id === event.id}
              onChange={() => setSelected(event)}
            />
            <span
              className="absolute inset-y-0 left-0 w-0.5 bg-accent opacity-0 transition-opacity group-has-checked:opacity-100"
              aria-hidden
            />
            <Image
              src={event.image}
              alt=""
              width={1200}
              height={630}
              sizes="(min-width: 640px) 240px, 112px"
              className="w-28 shrink-0 rounded-md border border-line sm:w-60"
            />
            <span className="min-w-0 flex-1">
              <span className="type-heading block">{event.name}</span>
              <span className="block text-sm">{event.subtitle}</span>
              <span className="mt-2.5 block text-[13px] leading-relaxed text-muted">
                {event.date}
                <br />
                {event.venue}
                <br />
                {event.pass}
              </span>
            </span>
            <span
              className="grid size-5 shrink-0 place-items-center rounded-full border border-ink/25 bg-white transition-colors group-has-checked:border-accent group-has-checked:bg-accent"
              aria-hidden
            >
              <Check className="size-3 text-white opacity-0 group-has-checked:opacity-100" />
            </span>
          </label>
        ))}
      </fieldset>

      <div className="h-fit min-w-0 space-y-6 border-t border-line px-5 py-8 sm:px-10 lg:sticky lg:top-16 lg:col-span-5 lg:border-t-0">
        {state.step !== "idle" && state.step !== "error" && (
          <Stepper step={state.step} network={network} />
        )}

        {state.step === "confirmed" ? (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
            <h2 className="type-heading">Your ticket is on-chain</h2>
            <p className="mt-1 text-sm text-muted">
              {state.event.name} — {state.event.subtitle}
            </p>
            <p className="mt-3 text-sm">
              <ExplorerLink href={txUrl(state.receipt.network, state.receipt.txHash)}>
                <span className="font-mono">{shortHex(state.receipt.txHash, 8)}</span>
              </ExplorerLink>
            </p>
            <div className="mt-5 empty:hidden">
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
              {openseaUrl && (
                <a
                  href={openseaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={secondaryButton}
                >
                  View on OpenSea
                </a>
              )}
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
              <h2 className="type-heading">Order summary</h2>
              <dl className="mt-4 divide-y divide-line border-y border-line text-sm">
                <SummaryRow label="Ticket" value={`${selected.name}, ${selected.pass}`} />
                <SummaryRow label="Network" value={status ? NETWORKS[network].label : "Checking…"} />
                <SummaryRow label="Mint fee" value="$0.00" />
                <SummaryRow label="Network gas" value="Paid by the relayer" />
                <SummaryRow label="You pay" value="$0.00" strong />
              </dl>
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
                disabled={busy || !token}
                className={`${primaryButton} w-full`}
              >
                {busy && <Loader2 className="size-4 animate-spin" aria-hidden />}
                {busy ? "Minting…" : "Mint Free Ticket"}
              </button>
            ) : (
              <button type="button" onClick={openConnectModal} className={`${primaryButton} w-full`}>
                Connect wallet to mint
              </button>
            )}

            <MobileMetaMaskLink />

            {state.step === "error" && (
              <div role="alert" className="rounded-md border border-line bg-white p-4 text-sm">
                <p>{state.message}</p>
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

function SummaryRow({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className={`flex justify-between gap-6 py-3 ${strong ? "font-semibold" : ""}`}>
      <dt className={strong ? "" : "text-muted"}>{label}</dt>
      <dd className="text-right tabular-nums">{value}</dd>
    </div>
  );
}

function Stepper({
  step,
  network,
}: {
  step: "sponsoring" | "confirmed";
  network: NetworkName;
}) {
  const labels = ["Sponsoring Gas", `Confirmed on ${NETWORKS[network].short}`];
  const current = { sponsoring: 0, confirmed: 2 }[step];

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
