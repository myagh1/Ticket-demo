import type { Address, Hash } from "viem";
import { base, baseSepolia } from "viem/chains";

import type { NetworkName } from "./sponsorship";

/** Browser-safe details for the two supported networks. */
export const NETWORKS = {
  base: { chain: base, label: "Base Mainnet", short: "Base", explorer: "https://basescan.org" },
  "base-sepolia": {
    chain: baseSepolia,
    label: "Base Sepolia",
    short: "Base Sepolia",
    explorer: "https://sepolia.basescan.org",
  },
} as const;

export const txUrl = (network: NetworkName, hash: Hash) =>
  `${NETWORKS[network].explorer}/tx/${hash}`;

export const contractUrl = (network: NetworkName, address: Address) =>
  `${NETWORKS[network].explorer}/address/${address}`;

export const tokenUrl = (network: NetworkName, address: Address, tokenId: number) =>
  `${NETWORKS[network].explorer}/token/${address}?a=${tokenId}`;

export const shortHex = (value: string, size = 4) =>
  `${value.slice(0, size + 2)}…${value.slice(-size)}`;

/** OpenSea no longer lists testnets, so only Base Mainnet tickets have a page. */
export function openseaItemUrl(
  network: NetworkName,
  contract: string,
  tokenId: number,
): string | null {
  return network === "base" ? `https://opensea.io/item/base/${contract}/${tokenId}` : null;
}
