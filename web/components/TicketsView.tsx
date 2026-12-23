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
    content = <p className="mt-10 text-sm text-muted">Reading your balances…</p>;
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
      <ul className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {owned.map(({ event, quantity }) => {
          const openseaUrl = openseaItemUrl(network, contract, event.id);
          return (
            <motion.li
              key={event.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={{ y: -3 }}
              className="flex flex-col overflow-hidden rounded-2xl border border-line bg-white"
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
                  <h2 className="font-semibold">
                    {event.name} — {event.subtitle}
                  </h2>
                  <span className="rounded-full bg-accent/10 px-2.5 py-0.5 font-mono text-xs font-medium text-accent">
                    ×{quantity.toString()}
                  </span>
                </div>
                <p className="mt-2 text-sm text-muted">
                  {event.pass} · {event.date}
                  <br />
                  {event.venue}
                  <br />
                  {event.entry} · {event.access}
                </p>
                <div className="mt-4 flex items-center justify-between border-t border-dashed border-line pt-4 text-sm">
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
          className="mt-8 inline-flex rounded-lg border border-line bg-white p-1 text-sm"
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
              className="rounded-md px-3 py-1 text-muted aria-pressed:bg-ink aria-pressed:text-white"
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
    <div className="mt-10 rounded-2xl border border-dashed border-line bg-white px-6 py-16 text-center">
      <Ticket className="mx-auto size-8 text-muted" aria-hidden />
      <h2 className="mt-4 text-lg font-semibold">{title}</h2>
      <p className="mt-1 text-sm text-muted">{body}</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">{children}</div>
    </div>
  );
}
