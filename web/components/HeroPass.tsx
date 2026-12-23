"use client";

import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import { BadgeCheck, RotateCw } from "lucide-react";
import Image from "next/image";
import { useState, type PointerEvent } from "react";
import { QRCodeSVG } from "qrcode.react";
import { useReadContract } from "wagmi";

import { ExplorerLink } from "@/components/ui";
import { useStatus } from "@/hooks/useStatus";
import { EVENTS } from "@/lib/events";
import { contractUrl, NETWORKS, shortHex, tokenUrl } from "@/lib/networks";
import { ticketPassAbi } from "@/lib/ticketPassAbi";

const TILT_DEGREES = 7;
const face =
  "absolute inset-0 overflow-hidden rounded-2xl border border-line bg-white [backface-visibility:hidden]";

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
            className="relative aspect-[4/5] w-full cursor-pointer sm:aspect-[40/21]"
          >
            <div className={face} inert={flipped}>
              <Image
                src="/tickets/1.png"
                alt={`${EVENTS[0].name} ${EVENTS[0].subtitle} ${EVENTS[0].pass}`}
                fill
                preload
                sizes="(min-width: 1024px) 560px, 100vw"
                className="object-contain"
              />
            </div>
            <div className={`${face} [transform:rotateY(180deg)]`} inert={!flipped}>
              <div className="flex h-full flex-col justify-center gap-4 p-5 sm:flex-row sm:items-center sm:gap-6">
                <dl className="min-w-0 flex-1 space-y-2 text-sm">
                  <div
                    className={`mb-3 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${verified ? "bg-emerald-50 text-emerald-700" : "bg-ink/5 text-muted"}`}
                  >
                    <BadgeCheck className="size-3.5" aria-hidden />
                    {verified ? "Verified on-chain" : "Checking contract…"}
                  </div>
                  <Row label="Token ID" value="#1" />
                  <Row label="Standard" value="ERC-1155" />
                  <Row label="Network" value={network ? NETWORKS[network].label : "—"} />
                  <Row label="Contract" value={address ? shortHex(address, 6) : "—"} />
                  {network && address && (
                    <div onClick={(event) => event.stopPropagation()}>
                      <ExplorerLink href={contractUrl(network, address)}>View on BaseScan</ExplorerLink>
                    </div>
                  )}
                </dl>
                <div className="self-center rounded-xl border border-line p-3">
                  {network && address ? (
                    <QRCodeSVG
                      value={tokenUrl(network, address, 1)}
                      size={112}
                      title="QR code linking to this token on BaseScan"
                    />
                  ) : (
                    <div className="size-28 rounded bg-ink/5" />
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
        className="mx-auto mt-4 flex items-center gap-2 text-sm text-muted hover:text-ink"
      >
        <RotateCw className="size-4" aria-hidden />
        {flipped ? "Show the front" : "Flip to see on-chain details"}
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
