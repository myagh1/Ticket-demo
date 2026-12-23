"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { useRef, useState, type KeyboardEvent } from "react";

import { LifecycleDiagram } from "@/components/contracts/LifecycleDiagram";
import { gutter } from "@/components/layout";
import { secondaryButton } from "@/components/ui";

type Stage = {
  /** Fits a narrow tab. */
  short: string;
  label: string;
  role: string;
  latency: string;
  gasPayer: string;
  location: string;
};

const STAGES: readonly Stage[] = [
  {
    short: "Wallet",
    label: "Visitor wallet",
    role: "Supplies the address that will own the ticket. Minting asks for no signature and no payment, so connecting is all a visitor does.",
    latency: "Set by the visitor",
    gasPayer: "Nobody. No transaction yet",
    location: "Visitor's browser",
  },
  {
    short: "Guardrails",
    label: "Turnstile and Redis",
    role: "Cloudflare Turnstile filters out bots. Redis then enforces rolling 24-hour limits per wallet and per IP address, and a lifetime cap on sponsored mints. Once the cap is reached, mints move to a free test network.",
    latency: "Under a second",
    gasPayer: "Nobody. This runs off-chain",
    location: "Web server",
  },
  {
    short: "Relayer",
    label: "Sponsored relayer",
    role: "A wallet run by this site, and the reason a mint is free. It rehearses the transaction first, so one that would fail is never paid for. Then it signs and sends the real one.",
    latency: "About a second",
    gasPayer: "Relayer, on the visitor's behalf",
    location: "Web server, then the Base network",
  },
  {
    short: "Contract",
    label: "TicketPass.sol on Base",
    role: "Checks that the sender is allowed to mint and that tickets remain, then records the new owner. If either check fails, the whole transaction is undone.",
    latency: "About 2 seconds, one Base block",
    gasPayer: "Relayer. The fee is charged here",
    location: "Base, an Ethereum layer 2",
  },
  {
    short: "Ownership",
    label: "Ownership and QR",
    role: "The ticket now sits in the visitor's wallet. The QR code states who owns it, and anyone can check that claim against the public record without asking us.",
    latency: "Under a second to read",
    gasPayer: "Nobody to verify. The holder to transfer",
    location: "Base, read from any device",
  },
];

const LABELS = STAGES.map((stage) => stage.label);

export function Lifecycle() {
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const stage = STAGES[active];

  function onKeyDown(event: KeyboardEvent) {
    const target = {
      ArrowRight: (active + 1) % STAGES.length,
      ArrowLeft: (active + STAGES.length - 1) % STAGES.length,
      Home: 0,
      End: STAGES.length - 1,
    }[event.key];
    if (target === undefined) return;
    event.preventDefault();
    setActive(target);
    tabs.current[target]?.focus();
  }

  return (
    <div className="border-t border-line">
      <div
        role="tablist"
        aria-label="Stages of a mint"
        onKeyDown={onKeyDown}
        className="grid grid-cols-5 divide-x divide-line border-b border-line"
      >
        {STAGES.map(({ short }, index) => (
          <button
            key={short}
            ref={(element) => {
              tabs.current[index] = element;
            }}
            type="button"
            role="tab"
            id={`stage-tab-${index}`}
            aria-controls="stage-panel"
            aria-selected={index === active}
            tabIndex={index === active ? 0 : -1}
            onClick={() => setActive(index)}
            className="-mb-px flex flex-col items-center gap-0.5 border-b-2 border-b-transparent py-3 text-[11px] text-muted transition-colors hover:text-ink focus-visible:-outline-offset-2 aria-selected:border-b-accent aria-selected:bg-white aria-selected:text-ink sm:flex-row sm:justify-center sm:gap-2 sm:py-4 sm:text-sm sm:font-medium"
          >
            <span className="tabular-nums">{index + 1}</span>
            {short}
          </button>
        ))}
      </div>

      <div className="grid lg:grid-cols-12">
        <div className="self-center px-3 py-6 sm:px-6 sm:py-8 lg:col-span-8">
          <LifecycleDiagram labels={LABELS} active={active} onSelect={setActive} />
        </div>

        <div
          className={`flex flex-col border-t border-line bg-white py-8 lg:col-span-4 lg:border-t-0 lg:border-l lg:!px-8 ${gutter}`}
        >
          <div
            role="tabpanel"
            id="stage-panel"
            aria-labelledby={`stage-tab-${active}`}
            className="min-h-[29rem] sm:min-h-[22rem] lg:min-h-[31rem]"
          >
            <h3 className="type-heading">{stage.label}</h3>
            <dl className="mt-4 text-sm">
              <dt className="sr-only">Role</dt>
              <dd className="text-[15px] leading-relaxed text-pretty text-muted">{stage.role}</dd>
              <Fact label="Typical latency" value={stage.latency} first />
              <Fact label="Who pays gas" value={stage.gasPayer} />
              <Fact label="Where it runs" value={stage.location} />
            </dl>
          </div>
          <div className="mt-auto flex gap-3 pt-6">
            <button
              type="button"
              onClick={() => setActive(active - 1)}
              disabled={active === 0}
              className={secondaryButton}
            >
              <ArrowLeft className="size-4" aria-hidden /> Back
            </button>
            <button
              type="button"
              onClick={() => setActive(active + 1)}
              disabled={active === STAGES.length - 1}
              className={`${secondaryButton} flex-1`}
            >
              Next step <ArrowRight className="size-4" aria-hidden />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function Fact({ label, value, first }: { label: string; value: string; first?: boolean }) {
  return (
    <div className={`border-t border-line py-3 ${first ? "mt-6" : ""}`}>
      <dt className="text-[13px] text-muted">{label}</dt>
      <dd className="mt-0.5 font-medium">{value}</dd>
    </div>
  );
}
