import Link from "next/link";

import { HeroPass } from "@/components/HeroPass";
import { StatusStrip } from "@/components/StatusStrip";
import { primaryButton, secondaryButton } from "@/components/ui";

const STEPS = [
  {
    title: "Connect Wallet",
    body: "Use MetaMask or any browser wallet. No account, email, or card.",
  },
  {
    title: "Free Gasless Mint",
    body: "Nothing to sign and no gas to pay. Our relayer mints your ticket.",
  },
  {
    title: "Verify & Transfer On-Chain",
    body: "Prove ownership with a QR code, or send the ticket to any wallet.",
  },
];

export default function Home() {
  return (
    <div className="space-y-20 sm:space-y-28">
      <section className="grid items-center gap-12 lg:grid-cols-[1fr_1.1fr]">
        <div>
          <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
            Ticketing, Reimagined <span className="whitespace-nowrap">On-Chain</span> — Try It Free
          </h1>
          <p className="mt-6 text-lg leading-relaxed text-muted">
            Traditional ticketing is full of middlemen, high fees, and fraud. With smart contracts,
            tickets become programmable digital assets that live in your own wallet. In this
            demonstration, we&apos;ve removed every cost and intermediary so you can experience the
            future of ownership for free.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/mint" className={primaryButton}>
              Mint a Free Ticket
            </Link>
            <Link href="/tickets" className={secondaryButton}>
              View My Tickets
            </Link>
          </div>
          <StatusStrip />
        </div>
        <HeroPass />
      </section>

      <section aria-labelledby="how">
        <h2 id="how" className="text-2xl font-semibold tracking-tight">
          How it works
        </h2>
        <ol className="mt-8 grid gap-4 md:grid-cols-3">
          {STEPS.map((step, index) => (
            <li key={step.title} className="rounded-2xl border border-line bg-white p-6">
              <span className="font-mono text-sm text-accent">0{index + 1}</span>
              <h3 className="mt-4 font-semibold">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{step.body}</p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
