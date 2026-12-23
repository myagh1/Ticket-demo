"use client";

import type { ReactNode } from "react";

import { useStatus } from "@/hooks/useStatus";
import { NETWORKS } from "@/lib/networks";

/** Live sponsorship figures. */
export function StatusStrip() {
  const { data, isError } = useStatus();
  const onMainnet = data?.activeNetwork === "base";
  const waiting = isError ? "Unavailable" : "Checking…";

  return (
    <dl
      aria-live="polite"
      className="grid divide-y divide-line border-y border-line sm:grid-cols-3 sm:divide-x sm:divide-y-0"
    >
      <Figure
        label="Free mints left"
        note={
          data
            ? `out of ${data.maxSponsoredMints.toLocaleString("en-US")} budgeted on Base Mainnet`
            : "on Base Mainnet"
        }
      >
        {data ? data.remainingSponsoredMints.toLocaleString("en-US") : waiting}
      </Figure>
      <Figure
        label="Minting on"
        note={data && !onMainnet ? "The test network, where gas is free" : "The live network"}
      >
        {data && (
          <span
            className={`mr-2.5 inline-block size-2 rounded-full align-middle ${onMainnet ? "bg-emerald-500" : "bg-amber-500"}`}
            aria-hidden
          />
        )}
        {data ? NETWORKS[data.activeNetwork].label : waiting}
      </Figure>
      <Figure label="Cost to you" note="This site pays the network fee">
        $0.00
      </Figure>
    </dl>
  );
}

function Figure({ label, note, children }: { label: string; note: string; children: ReactNode }) {
  return (
    <div className="py-6 sm:px-8 sm:first:pl-0 sm:last:pr-0">
      <dt className="text-sm text-muted">{label}</dt>
      <dd>
        <span className="mt-1.5 block text-2xl font-medium tracking-tight">{children}</span>
        <span className="mt-1 block text-sm text-muted">{note}</span>
      </dd>
    </div>
  );
}
