"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { useRef, useState, type KeyboardEvent } from "react";

import { secondaryButton } from "@/components/buttons";
import { LifecycleDiagram } from "@/components/contracts/LifecycleDiagram";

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
    label: "Your wallet",
    role: "This is where the ticket will end up. The site only needs the address, so you never sign or pay for anything here.",
    latency: "Up to you",
    gasPayer: "Nobody, there is no transaction yet",
    location: "Your browser",
  },
  {
    short: "Checks",
    label: "Turnstile and Redis",
    role: "Free tickets attract bots, so Cloudflare Turnstile checks that you are a person. Redis then counts mints per wallet and per IP address over the last 24 hours. It also tracks a total budget. Once that is used up, mints move to a free test network.",
    latency: "Under a second",
    gasPayer: "Nobody, this runs off-chain",
    location: "Web server",
  },
  {
    short: "Relayer",
    label: "Sponsored relayer",
    role: "This is a wallet the site controls, and it is why your mint is free. It simulates the transaction first to avoid paying for one that would fail. Then it signs and sends it.",
    latency: "About a second",
    gasPayer: "The relayer, on your behalf",
    location: "Web server, then the Base network",
  },
  {
    short: "Contract",
    label: "TicketPass.sol on Base",
    role: "The contract checks that the sender is allowed to mint and that tickets are left, then records you as the owner. If either check fails, the whole transaction is undone.",
    latency: "About 2 seconds, one Base block",
    gasPayer: "The relayer, and the fee is charged here",
    location: "Base, an Ethereum layer 2",
  },
  {
    short: "Ownership",
    label: "Ownership and QR",
    role: "The ticket is now in your wallet. Its QR code says who owns it, and anyone can compare that with the public record without asking this site.",
    latency: "Under a second to read",
    gasPayer: "Free to check. You pay to transfer",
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
    <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-raised">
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
            className="-mb-px border-b-2 border-b-transparent px-1 py-3.5 text-center text-[11px] font-medium text-muted transition-colors hover:text-ink focus-visible:-outline-offset-2 aria-selected:border-b-accent aria-selected:text-ink sm:px-5 sm:py-4 sm:text-sm"
          >
            {short}
          </button>
        ))}
      </div>

      <div className="grid lg:grid-cols-12">
        <div className="self-center px-3 py-6 sm:px-6 sm:py-8 lg:col-span-8">
          <LifecycleDiagram labels={LABELS} active={active} onSelect={setActive} />
        </div>

        <div className="flex flex-col border-t border-line px-5 py-8 sm:px-8 lg:col-span-4 lg:border-t-0 lg:border-l">
          <div
            role="tabpanel"
            id="stage-panel"
            tabIndex={0}
            aria-labelledby={`stage-tab-${active}`}
            className="min-h-[27rem] sm:min-h-[20rem] lg:min-h-[28rem]"
          >
            <h3 className="type-subtitle">{stage.label}</h3>
            <dl className="mt-4 text-sm">
              <dt className="sr-only">Role</dt>
              <dd className="text-base leading-relaxed text-pretty text-muted">{stage.role}</dd>
              <Fact label="Typical time" value={stage.latency} first />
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
