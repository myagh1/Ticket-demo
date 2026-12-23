"use client";

import { Loader2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import {
  BaseError,
  ContractFunctionRevertedError,
  getAddress,
  isAddress,
  UserRejectedRequestError,
  zeroAddress,
  type Hash,
} from "viem";
import { useAccount, usePublicClient, useSwitchChain, useWriteContract } from "wagmi";

import { primaryButton } from "@/components/buttons";
import { Modal } from "@/components/Modal";
import { ExplorerLink } from "@/components/ui";
import type { TicketModalProps } from "@/components/VerifyModal";
import { NETWORKS, txUrl } from "@/lib/networks";
import { ticketPassAbi } from "@/lib/ticketPassAbi";

type TransferState =
  | { step: "idle" }
  | { step: "wallet" }
  | { step: "pending"; hash: Hash }
  | { step: "confirmed"; hash: Hash }
  | { step: "error"; message: string; hash?: Hash };

function describe(error: unknown): string {
  if (error instanceof BaseError) {
    if (error.walk((e) => e instanceof UserRejectedRequestError)) {
      return "Request cancelled. Your ticket has not moved.";
    }
    const revert = error.walk((e) => e instanceof ContractFunctionRevertedError);
    if (revert instanceof ContractFunctionRevertedError) {
      return revert.data?.errorName === "TokenNotTransferable"
        ? "This ticket is locked to its first owner, so it cannot be transferred."
        : "The contract rejected this transfer. Check the recipient can receive tickets.";
    }
    if (/insufficient funds/i.test(error.message)) {
      return "Your wallet needs a little ETH on this network to pay transfer gas.";
    }
  }
  return "The transfer could not be completed. Please try again.";
}

export function TransferModal({
  event,
  network,
  contract,
  owner,
  onClose,
  onTransferred,
}: TicketModalProps & { onTransferred: () => void }) {
  const [recipient, setRecipient] = useState("");
  const [state, setState] = useState<TransferState>({ step: "idle" });
  const { chainId: walletChainId } = useAccount();
  const { switchChainAsync } = useSwitchChain();
  const { writeContractAsync } = useWriteContract();
  const chain = NETWORKS[network].chain;
  const publicClient = usePublicClient({ chainId: chain.id });

  const to = recipient.trim();
  const valid =
    isAddress(to) && getAddress(to) !== zeroAddress && getAddress(to) !== getAddress(owner);
  const busy = state.step === "wallet" || state.step === "pending";

  async function transfer(submit: FormEvent) {
    submit.preventDefault();
    if (!valid || busy || !publicClient) return;

    let hash: Hash | undefined;
    try {
      setState({ step: "wallet" });
      if (walletChainId !== chain.id) await switchChainAsync({ chainId: chain.id });

      // Simulating first surfaces reverts before the wallet asks the visitor to pay gas.
      const { request } = await publicClient.simulateContract({
        account: owner,
        address: contract,
        abi: ticketPassAbi,
        functionName: "safeTransferFrom",
        args: [owner, getAddress(to), BigInt(event.id), 1n, "0x"],
      });
      // Pass the address, not a local account object, so the connected wallet signs.
      hash = await writeContractAsync({ ...request, account: owner, chainId: chain.id });
      setState({ step: "pending", hash });

      const receipt = await publicClient.waitForTransactionReceipt({ hash });
      if (receipt.status !== "success") {
        setState({ step: "error", message: "The transfer failed on-chain.", hash });
        return;
      }
      setState({ step: "confirmed", hash });
      onTransferred();
    } catch (error) {
      setState({
        step: "error",
        hash,
        message: hash
          ? "Sent, but not confirmed yet. Check the transaction before retrying."
          : describe(error),
      });
    }
  }

  const hash = "hash" in state ? state.hash : undefined;

  return (
    <Modal title={`Send your ${event.name} ticket`} onClose={onClose}>
      {state.step === "confirmed" ? (
        <p role="status" className="text-sm">
          Transfer confirmed. The ticket now belongs to{" "}
          <span className="font-mono text-xs break-all">{getAddress(to)}</span>.
        </p>
      ) : (
        <form onSubmit={transfer} className="space-y-4">
          <label className="block text-sm font-medium">
            Recipient address
            <input
              value={recipient}
              onChange={(change) => setRecipient(change.target.value)}
              disabled={busy}
              placeholder="0x…"
              autoComplete="off"
              spellCheck={false}
              aria-invalid={Boolean(to) && !valid}
              aria-describedby={to && !valid ? "recipient-error" : undefined}
              className="mt-1.5 w-full rounded-xl border border-[#858d9b] px-3 py-2.5 font-mono text-xs placeholder:text-muted"
            />
          </label>
          {to && !valid && (
            <p id="recipient-error" className="text-sm text-red-700">
              Enter a valid address other than your own.
            </p>
          )}
          <p className="text-sm text-muted">
            A transfer can&apos;t be undone. Your wallet pays a small network fee on{" "}
            {NETWORKS[network].label}.
          </p>
          <button type="submit" disabled={!valid || busy} className={`${primaryButton} w-full`}>
            {busy && <Loader2 className="size-4 animate-spin" aria-hidden />}
            {state.step === "wallet"
              ? "Confirm in your wallet…"
              : state.step === "pending"
                ? "Waiting for confirmation…"
                : "Transfer ticket"}
          </button>
        </form>
      )}
      {state.step === "error" && (
        <p role="alert" className="mt-4 text-sm">
          {state.message}
        </p>
      )}
      {hash && (
        <p className="mt-4 text-sm">
          <ExplorerLink href={txUrl(network, hash)}>View transaction on BaseScan</ExplorerLink>
        </p>
      )}
    </Modal>
  );
}
