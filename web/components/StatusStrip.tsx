"use client";

import type { ReactNode } from "react";

import { useStatus } from "@/hooks/useStatus";
import { NETWORKS } from "@/lib/networks";

/** Live sponsorship figures, set for a charcoal background. */
export function StatusStrip() {
  const { data, isError } = useStatus();
  const onMainnet = data?.activeNetwork === "base";
  const waiting = isError ? "Unavailable" : "Checking…";

  return (
    <dl
      aria-live="polite"
      className="grid gap-x-10 gap-y-8 sm:grid-cols-[1.5fr_1fr_1fr]"
    >
      <Figure
        label="Sponsored mints left"
        note={
          data
            ? `of ${data.maxSponsoredMints.toLocaleString("en-US")} on Base Mainnet`
            : "on Base Mainnet"
        }
      >
        {data ? data.remainingSponsoredMints.toLocaleString("en-US") : waiting}
      </Figure>
      <Figure
        label="Active network"
        note={data && !onMainnet ? "Free demo mode on the test network" : "Tickets mint here"}
      >
        {data && (
          <span
            className={`mr-2.5 inline-block size-2 rounded-full align-middle ${onMainnet ? "bg-emerald-400" : "bg-amber-400"}`}
            aria-hidden
          />
        )}
        {data ? NETWORKS[data.activeNetwork].label : waiting}
      </Figure>
      <Figure label="Cost to you" note="The relayer pays the gas">
        $0.00
      </Figure>
    </dl>
  );
}

function Figure({ label, note, children }: { label: string; note: string; children: ReactNode }) {
  return (
    <div className="border-t border-canvas/25 pt-4">
      <dt className="text-[13px] text-canvas/65">{label}</dt>
      <dd>
        <span className="type-title mt-2 block">{children}</span>
        <span className="mt-1.5 block text-[13px] text-canvas/65">{note}</span>
      </dd>
    </div>
  );
}
