import type { Address } from "viem";

/** The exact text a visitor signs (EIP-191) to prove they control the receiving wallet. */
export function buildClaimMessage(address: Address, nonce: string): string {
  return [
    "Claim your free on-chain demo ticket",
    "",
    "Sign this message to prove you own this wallet. Signing costs zero gas and does not send a transaction.",
    "",
    `Wallet: ${address}`,
    `Nonce: ${nonce}`,
  ].join("\n");
}
