"use client";

import type { ReactNode } from "react";

import { useStatus } from "@/hooks/useStatus";
import { NETWORKS } from "@/lib/networks";

/** A ledger of live sponsorship figures, ruled across the full width of the page. */
export function StatusStrip() {
  const { data, isError } = useStatus();
  const onMainnet = data?.activeNetwork === "base";
  const waiting = isError ? "Unavailable" : "Checking…";

  return (
    <dl
      aria-live="polite"
      className="grid grid-cols-2 gap-px border-b border-line bg-line lg:grid-cols-4"
    >
      <Figure
        label="Active network"
        note={data && !onMainnet ? "Free demo mode on the test network" : "Tickets mint here"}
      >
        <span
          className={`size-2 shrink-0 rounded-full ${data ? (onMainnet ? "bg-emerald-500" : "bg-amber-500") : "bg-ink/20"}`}
          aria-hidden
        />
        {data ? NETWORKS[data.activeNetwork].label : waiting}
      </Figure>
      <Figure
        label="Sponsored mints left"
        note={data ? `of ${data.maxSponsoredMints.toLocaleString("en-US")} on Base Mainnet` : "on Base Mainnet"}
      >
        {data ? data.remainingSponsoredMints.toLocaleString("en-US") : waiting}
      </Figure>
      <Figure label="Cost to you" note="The relayer pays the gas">
        $0.00
      </Figure>
      <Figure label="Token standard" note="One token ID per event">
        ERC-1155
      </Figure>
    </dl>
  );
}

function Figure({ label, note, children }: { label: string; note: string; children: ReactNode }) {
  return (
    <div className="bg-canvas px-5 py-6 sm:px-10">
      <dt className="text-[13px] text-muted">{label}</dt>
      <dd>
        <span className="mt-1.5 flex items-center gap-2 font-semibold tracking-tight tabular-nums">
          {children}
        </span>
        <span className="mt-0.5 block text-[13px] text-muted">{note}</span>
      </dd>
    </div>
  );
}
