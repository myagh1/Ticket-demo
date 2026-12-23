"use client";

import { useConnectModal } from "@rainbow-me/rainbowkit";
import { motion } from "framer-motion";
import { QrCode, Send } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState, type ReactNode } from "react";
import type { Address } from "viem";
import { useAccount, useReadContracts } from "wagmi";

import { AddToWalletButton } from "@/components/AddToWalletButton";
import { primaryButton, secondaryButton } from "@/components/buttons";
import { MobileMetaMaskLink } from "@/components/MobileMetaMaskLink";
import { TicketStub } from "@/components/TicketStub";
import { TransferModal } from "@/components/TransferModal";
import { ExplorerLink } from "@/components/ui";
import { VerifyModal } from "@/components/VerifyModal";
import { useStatus } from "@/hooks/useStatus";
import { EVENTS, type TicketEvent } from "@/lib/events";
import { NETWORKS, openseaItemUrl, tokenUrl } from "@/lib/networks";
import type { NetworkName } from "@/lib/sponsorship";
import { ticketPassAbi } from "@/lib/ticketPassAbi";

type OpenModal = { kind: "verify" | "transfer"; event: TicketEvent };

export function TicketsView() {
  const { address: owner } = useAccount();
  const { openConnectModal } = useConnectModal();
  const { data: status, isError: statusFailed } = useStatus();
  const requested = useSearchParams().get("network");
  const [picked, setPicked] = useState<NetworkName | null>(null);
  const [modal, setModal] = useState<OpenModal | null>(null);

  const preferred =
    picked ?? (requested === "base" || requested === "base-sepolia" ? requested : null);
  const network: NetworkName | undefined =
    preferred && status?.contracts[preferred] ? preferred : status?.activeNetwork;
  const contract: Address | undefined = (network && status?.contracts[network]) || undefined;
  const chainId = network && NETWORKS[network].chain.id;

  const balances = useReadContracts({
    allowFailure: false,
    contracts: [
      {
        address: contract,
        abi: ticketPassAbi,
        functionName: "balanceOfBatch",
        args: [EVENTS.map(() => owner!), EVENTS.map((event) => BigInt(event.id))],
        chainId,
      },
    ],
    query: { enabled: Boolean(owner && contract), refetchInterval: 15_000 },
  });

  if (!owner) {
    return (
      <EmptyState title="Connect your wallet" body="Tickets are stored under your wallet address, so that is how this page finds them.">
        <button type="button" onClick={openConnectModal} className={primaryButton}>
          Connect wallet
        </button>
        <Link href="/mint" className={secondaryButton}>
          Mint a ticket
        </Link>
        <div className="basis-full empty:hidden">
          <MobileMetaMaskLink />
        </div>
      </EmptyState>
    );
  }

  const quantities = balances.data?.[0];
  const owned = EVENTS.map((event, index) => ({
    event,
    quantity: quantities?.[index] ?? 0n,
  })).filter(({ quantity }) => quantity > 0n);

  let content: ReactNode;
  if (statusFailed || balances.isError) {
    content = (
      <EmptyState title="Couldn't read your tickets" body="The network did not respond. Your tickets are safe, so try again in a moment.">
        <button type="button" onClick={() => balances.refetch()} className={secondaryButton}>
          Try again
        </button>
      </EmptyState>
    );
  } else if (!quantities || !network || !contract) {
    content = <p className="shell py-20 text-sm text-muted">Looking up your tickets…</p>;
  } else if (owned.length === 0) {
    content = (
      <EmptyState
        title="No tickets yet"
        body={`This wallet holds no tickets on ${NETWORKS[network].label}.`}
      >
        <Link href="/mint" className={primaryButton}>
          Mint a free ticket
        </Link>
      </EmptyState>
    );
  } else {
    content = (
      <ul className="shell pb-20 sm:pb-28">
        {owned.map(({ event, quantity }) => {
          const openseaUrl = openseaItemUrl(network, contract, event.id);
          return (
            <motion.li
              key={event.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="grid items-center gap-x-14 gap-y-8 border-line py-10 first:pt-0 not-first:border-t sm:py-14 lg:grid-cols-12"
            >
              <div className="lg:col-span-7">
                <TicketStub event={event} network={network} />
              </div>
              <div className="flex flex-col lg:col-span-5">
                <div className="flex items-baseline justify-between gap-3">
                  <h2 className="type-title">{event.name}</h2>
                  <span className="text-muted tabular-nums">×{quantity.toString()}</span>
                </div>
                <div className="mt-5 flex items-center justify-between border-y border-line py-3 text-sm">
                  <span className="font-mono text-xs text-muted">
                    #{event.id} · {event.serial}
                  </span>
                  <ExplorerLink href={tokenUrl(network, contract, event.id)}>BaseScan</ExplorerLink>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setModal({ kind: "verify", event })}
                    className={secondaryButton}
                  >
                    <QrCode className="size-4" aria-hidden /> Show QR code
                  </button>
                  <button
                    type="button"
                    onClick={() => setModal({ kind: "transfer", event })}
                    className={secondaryButton}
                  >
                    <Send className="size-4" aria-hidden /> Transfer
                  </button>
                </div>
                {openseaUrl && (
                  <a
                    href={openseaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`${secondaryButton} mt-3`}
                  >
                    View on OpenSea
                  </a>
                )}
                <div className="mt-3 empty:hidden">
                  <AddToWalletButton
                    key={`${network}-${owner}`}
                    network={network}
                    tokenId={event.id}
                  />
                </div>
              </div>
            </motion.li>
          );
        })}
      </ul>
    );
  }

  const modalProps =
    modal && network && contract
      ? { event: modal.event, network, contract, owner, onClose: () => setModal(null) }
      : null;

  return (
    <>
      {status?.contracts.base && (
        <div
          role="group"
          aria-label="Network"
          className="shell mb-10 flex gap-2 text-sm font-medium"
        >
          {(["base", "base-sepolia"] as const).map((name) => (
            <button
              key={name}
              type="button"
              aria-pressed={network === name}
              onClick={() => {
                setPicked(name);
                setModal(null);
              }}
              className="h-9 rounded-full px-4 text-muted transition-colors hover:text-ink aria-pressed:bg-accent-soft aria-pressed:text-accent-hover"
            >
              {NETWORKS[name].label}
            </button>
          ))}
        </div>
      )}
      {content}
      {modalProps && modal?.kind === "verify" && <VerifyModal {...modalProps} />}
      {modalProps && modal?.kind === "transfer" && (
        <TransferModal {...modalProps} onTransferred={() => void balances.refetch()} />
      )}
    </>
  );
}

function EmptyState({
  title,
  body,
  children,
}: {
  title: string;
  body: string;
  children: ReactNode;
}) {
  return (
    <div className="shell grid gap-x-14 gap-y-10 pb-20 sm:pb-28 lg:grid-cols-12 lg:items-center">
      <div className="lg:order-2 lg:col-span-5">
        <h2 className="type-title">{title}</h2>
        <p className="mt-3 text-muted">{body}</p>
        <div className="mt-7 flex flex-wrap gap-3">{children}</div>
      </div>
      {/* The outline of a ticket, waiting to be filled. */}
      <div
        className="ticket-cut flex aspect-[2/1] overflow-hidden rounded-2xl bg-surface [--cut:76%] [--notch:1rem] lg:col-span-7"
        aria-hidden
      >
        <div className="relative w-[76%] overflow-hidden">
          <div className="rosette -right-1/4 -bottom-1/2 w-3/4 bg-[#dfe3ea]" />
        </div>
        <div className="flex-1 border-l-2 border-dashed border-white bg-[#eef0f4]" />
      </div>
    </div>
  );
}
