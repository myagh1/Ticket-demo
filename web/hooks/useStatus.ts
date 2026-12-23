"use client";

import { useQuery } from "@tanstack/react-query";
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

export function useStatus() {
  return useQuery({
    queryKey: STATUS_QUERY_KEY,
    queryFn: async (): Promise<Status> => {
      const response = await fetch("/api/status", { cache: "no-store" });
      if (!response.ok) throw new Error("Status unavailable");
      return response.json();
    },
    refetchInterval: 30_000,
  });
}
