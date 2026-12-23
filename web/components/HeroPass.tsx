"use client";

import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import { BadgeCheck, RotateCw } from "lucide-react";
import { useState, type PointerEvent } from "react";
import { QRCodeSVG } from "qrcode.react";
import { useReadContract } from "wagmi";

import { TicketStub, ticketShape } from "@/components/TicketStub";
import { ExplorerLink } from "@/components/ui";
import { useStatus } from "@/hooks/useStatus";
import { EVENTS } from "@/lib/events";
import { contractUrl, NETWORKS, shortHex, tokenUrl } from "@/lib/networks";
import { ticketPassAbi } from "@/lib/ticketPassAbi";

const TILT_DEGREES = 7;
const face = "absolute inset-0 [backface-visibility:hidden]";

export function HeroPass() {
  const [flipped, setFlipped] = useState(false);
  const reducedMotion = useReducedMotion();
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const spring = { stiffness: 200, damping: 20 };
  const rotateX = useSpring(useTransform(pointerY, [-0.5, 0.5], [TILT_DEGREES, -TILT_DEGREES]), spring);
  const rotateY = useSpring(useTransform(pointerX, [-0.5, 0.5], [-TILT_DEGREES, TILT_DEGREES]), spring);

  const { data: status } = useStatus();
  const network = status?.activeNetwork;
  const address = status?.contractAddress;
  // The badge is only shown once the contract itself confirms that event 1 exists.
  const { data: config } = useReadContract({
    address,
    abi: ticketPassAbi,
    functionName: "eventConfig",
    args: [1n],
    chainId: network && NETWORKS[network].chain.id,
    query: { enabled: Boolean(address) },
  });
  const verified = config?.[2] === true;

  function tilt(event: PointerEvent<HTMLDivElement>) {
    if (reducedMotion || event.pointerType !== "mouse") return;
    const box = event.currentTarget.getBoundingClientRect();
    pointerX.set((event.clientX - box.left) / box.width - 0.5);
    pointerY.set((event.clientY - box.top) / box.height - 0.5);
  }

  function resetTilt() {
    pointerX.set(0);
    pointerY.set(0);
  }

  return (
    <div>
      <div className="[perspective:1200px]" onPointerMove={tilt} onPointerLeave={resetTilt}>
        <motion.div style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}>
          <motion.div
            onClick={() => setFlipped((value) => !value)}
            animate={{ rotateY: flipped ? 180 : 0 }}
            transition={{ type: "spring", stiffness: 140, damping: 20 }}
            style={{ transformStyle: "preserve-3d" }}
            className={`relative w-full cursor-pointer ${ticketShape}`}
          >
            <div className={face} inert={flipped}>
              <TicketStub event={EVENTS[0]} />
            </div>
            <div
              className={`${face} rounded-2xl bg-white shadow-raised [transform:rotateY(180deg)]`}
              inert={!flipped}
            >
              <div className="flex h-full items-center gap-5 p-5 sm:gap-10 sm:p-10">
                <dl className="min-w-0 flex-1 space-y-1.5 text-[13px] sm:space-y-2.5 sm:text-sm">
                  <div
                    className={`mb-3 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${verified ? "bg-emerald-50 text-emerald-700" : "bg-surface text-muted"}`}
                  >
                    <BadgeCheck className="size-3.5" aria-hidden />
                    {verified ? "Found on the contract" : "Checking contract…"}
                  </div>
                  <Row label="Token ID" value="#1" />
                  <Row label="Standard" value="ERC-1155" />
                  <Row label="Network" value={network ? NETWORKS[network].label : "Checking…"} />
                  <Row label="Contract" value={address ? shortHex(address) : "Checking…"} />
                  {network && address && (
                    <div onClick={(event) => event.stopPropagation()}>
                      <ExplorerLink href={contractUrl(network, address)}>View on BaseScan</ExplorerLink>
                    </div>
                  )}
                </dl>
                <div className="border-l-2 border-dashed border-line pl-5 sm:pl-10">
                  {network && address ? (
                    <QRCodeSVG
                      value={tokenUrl(network, address, 1)}
                      size={160}
                      className="size-24 sm:size-40"
                      title="QR code linking to this token on BaseScan"
                    />
                  ) : (
                    <div className="size-24 bg-surface sm:size-40" />
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </div>
      <button
        type="button"
        onClick={() => setFlipped((value) => !value)}
        aria-pressed={flipped}
        className="group mx-auto mt-5 flex items-center gap-2 text-sm font-medium text-muted transition-colors hover:text-ink"
      >
        <RotateCw
          className="size-4 transition-transform duration-300 group-hover:rotate-90"
          aria-hidden
        />
        {flipped ? "Show the front" : "Flip for the contract details"}
      </button>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-muted">{label}</dt>
      <dd className="truncate font-mono text-[13px]">{value}</dd>
    </div>
  );
}
