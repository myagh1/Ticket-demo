"use client";

import { useStatus } from "@/hooks/useStatus";
import { NETWORKS } from "@/lib/networks";

export function StatusStrip() {
  const { data, isError } = useStatus();

  let message = "Checking network status…";
  if (data) {
    message =
      data.activeNetwork === "base"
        ? `${data.remainingSponsoredMints} of ${data.maxSponsoredMints} sponsored mints remaining`
        : "Free demo mode — tickets mint on the Base Sepolia test network";
  } else if (isError) {
    message = "Live status is unavailable right now";
  }

  return (
    <div
      role="status"
      className="mt-8 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border border-line bg-white px-4 py-3 text-sm"
    >
      <span
        className={`size-2 rounded-full ${data ? (data.activeNetwork === "base" ? "bg-emerald-500" : "bg-amber-500") : "bg-line"}`}
        aria-hidden
      />
      {data && <span className="font-medium">{NETWORKS[data.activeNetwork].label}</span>}
      <span className="text-muted">{message}</span>
    </div>
  );
}
