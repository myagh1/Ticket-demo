"use client";

import { BadgeCheck } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import type { Address } from "viem";

import { Modal } from "@/components/Modal";
import { CopyButton, ExplorerLink } from "@/components/ui";
import type { TicketEvent } from "@/lib/events";
import { NETWORKS, tokenUrl } from "@/lib/networks";
import type { NetworkName } from "@/lib/sponsorship";

export type TicketModalProps = {
  event: TicketEvent;
  network: NetworkName;
  contract: Address;
  owner: Address;
  onClose: () => void;
};

/** The QR carries only the claim. A checker must confirm it with `balanceOf` on-chain. */
export function VerifyModal({ event, network, contract, owner, onClose }: TicketModalProps) {
  const proof = { contract, chainId: NETWORKS[network].chain.id, tokenId: event.id, owner };
  const payload = JSON.stringify(proof);

  return (
    <Modal title={`${event.name}: ${event.subtitle}`} onClose={onClose}>
      <p className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
        <BadgeCheck className="size-3.5" aria-hidden />
        Ownership verified on {NETWORKS[network].label}
      </p>
      <div className="my-5 flex justify-center">
        <div className="rounded-xl border border-line p-4">
          <QRCodeSVG value={payload} size={192} title={`QR code with the ownership proof for your ${event.name} ticket`} />
        </div>
      </div>
      <dl className="space-y-2 text-sm">
        {Object.entries(proof).map(([key, value]) => (
          <div key={key}>
            <dt className="text-muted">{key}</dt>
            <dd className="font-mono text-xs break-all">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-sm">
        <CopyButton value={payload} label="Copy proof" />
        <ExplorerLink href={tokenUrl(network, contract, event.id)}>View on BaseScan</ExplorerLink>
      </div>
    </Modal>
  );
}
