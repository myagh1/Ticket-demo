"use client";

import { useQuery } from "@tanstack/react-query";
import { useSyncExternalStore } from "react";
import type { Address } from "viem";

import type { NetworkName } from "@/lib/sponsorship";

export type Status = {
  activeNetwork: NetworkName;
  sponsorEnabled: boolean;
  sponsoredMintsUsed: number;
  maxSponsoredMints: number;
  remainingSponsoredMints: number;
  contractAddress: Address;
  contracts: { base: Address | null; "base-sepolia": Address };
};

export const STATUS_QUERY_KEY = ["status"];

const subscribe = () => () => {};

/**
 * The live sponsorship status. The nav can fetch it before the rest of the page has hydrated, so
 * each component sees no data on its first render, which keeps it identical to the server's HTML.
 */
export function useStatus() {
  const hydrated = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  const { data, isError } = useQuery({
    queryKey: STATUS_QUERY_KEY,
    queryFn: async (): Promise<Status> => {
      const response = await fetch("/api/status", { cache: "no-store" });
      if (!response.ok) throw new Error("Status unavailable");
      return response.json();
    },
    refetchInterval: 30_000,
  });
  return { data: hydrated ? data : undefined, isError: hydrated && isError };
}
