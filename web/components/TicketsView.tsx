"use client";

import { useConnectModal } from "@rainbow-me/rainbowkit";
import { motion } from "framer-motion";
import { QrCode, Send, Ticket } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState, type ReactNode } from "react";
import type { Address } from "viem";
import { useAccount, useReadContracts } from "wagmi";

import { AddToWalletButton } from "@/components/AddToWalletButton";
import { gutter } from "@/components/layout";
import { MobileMetaMaskLink } from "@/components/MobileMetaMaskLink";
import { TransferModal } from "@/components/TransferModal";
import { ExplorerLink, primaryButton, secondaryButton } from "@/components/ui";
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
      <EmptyState title="Connect your wallet" body="Your tickets live in your wallet, not with us.">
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
      <EmptyState title="Couldn't read your tickets" body="The network didn't respond.">
        <button type="button" onClick={() => balances.refetch()} className={secondaryButton}>
          Try again
        </button>
      </EmptyState>
    );
  } else if (!quantities || !network || !contract) {
    content = <p className={`py-16 text-sm text-muted ${gutter}`}>Reading your balances…</p>;
  } else if (owned.length === 0) {
    content = (
      <EmptyState
        title="No tickets yet"
        body={`This wallet holds no tickets on ${NETWORKS[network].label}.`}
      >
        <Link href="/mint" className={primaryButton}>
          Mint a Free Ticket
        </Link>
      </EmptyState>
    );
  } else {
    content = (
      <ul className={`grid gap-6 py-10 md:grid-cols-2 lg:grid-cols-3 ${gutter}`}>
        {owned.map(({ event, quantity }) => {
          const openseaUrl = openseaItemUrl(network, contract, event.id);
          return (
            <motion.li
              key={event.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col overflow-hidden rounded-lg border border-line bg-white"
            >
              <Image
                src={event.image}
                alt={`${event.name} ${event.pass}`}
                width={1200}
                height={630}
                sizes="(min-width: 1024px) 360px, (min-width: 768px) 50vw, 100vw"
                className="border-b border-line"
              />
              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="type-heading">{event.name}</h2>
                    <p className="text-sm">{event.subtitle}</p>
                  </div>
                  <span className="font-mono text-sm">×{quantity.toString()}</span>
                </div>
                <dl className="mt-4 divide-y divide-line border-y border-line text-[13px]">
                  <DetailRow label="Pass" value={event.pass} />
                  <DetailRow label="Date" value={event.date} />
                  <DetailRow label="Venue" value={event.venue} />
                  <DetailRow label="Entry" value={event.entry} />
                  <DetailRow label="Access" value={event.access} />
                </dl>
                <div className="mt-4 flex items-center justify-between text-sm">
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
                    <QrCode className="size-4" aria-hidden /> Verify / QR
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
          className={`flex gap-6 border-b border-line text-sm ${gutter}`}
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
              className="-mb-px h-12 border-b-2 border-transparent text-muted transition-colors hover:text-ink aria-pressed:border-ink aria-pressed:text-ink"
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

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4 py-2">
      <dt className="text-muted">{label}</dt>
      <dd className="text-right">{value}</dd>
    </div>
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
    <div className={`grid gap-x-12 gap-y-10 py-14 sm:py-20 lg:grid-cols-12 lg:items-center ${gutter}`}>
      <div className="lg:order-2 lg:col-span-5">
        <h2 className="type-title">{title}</h2>
        <p className="mt-3 text-muted">{body}</p>
        <div className="mt-7 flex flex-wrap gap-3">{children}</div>
      </div>
      {/* The outline of a ticket, waiting to be filled. */}
      <div
        className="flex aspect-[2/1] max-h-72 rounded-lg border border-dashed border-ink/20 lg:col-span-7"
        aria-hidden
      >
        <div className="flex flex-1 items-center justify-center">
          <Ticket className="size-7 text-ink/25" strokeWidth={1.5} />
        </div>
        <div className="w-1/4 border-l border-dashed border-ink/20" />
      </div>
    </div>
  );
}
