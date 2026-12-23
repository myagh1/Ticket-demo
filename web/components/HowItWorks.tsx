"use client";

import { ArrowRight, BadgeCheck, Wallet } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import type { ReactNode } from "react";

import { TicketStub } from "@/components/TicketStub";
import { EVENTS } from "@/lib/events";

const SAMPLE_OWNER = "0x71C4…9A3e";
const SAMPLE_RECIPIENT = "0x2bD9…41F0";

const card = "rounded-xl border border-line bg-white shadow-raised";

/** Each step of the demo, shown with a small piece of the interface it describes. */
export function HowItWorks() {
  return (
    <ul className="mt-10 grid gap-x-10 gap-y-14 sm:mt-14 md:grid-cols-2">
      <Step
        title="You connect a wallet"
        body="MetaMask, Coinbase Wallet, and most browser wallets work. The site only needs your public address, so there is no account to create and nothing to sign."
      >
        <div className={`${card} flex w-72 items-center gap-3 p-4`}>
          <span className="grid size-10 place-items-center rounded-full bg-accent-soft text-accent">
            <Wallet className="size-5" />
          </span>
          <span>
            <span className="block font-mono text-sm">{SAMPLE_OWNER}</span>
            <span className="mt-0.5 flex items-center gap-1.5 text-[13px] text-muted">
              <span className="size-1.5 rounded-full bg-emerald-500" /> Connected
            </span>
          </span>
        </div>
      </Step>

      <Step
        title="The site pays the network fee"
        body="Writing to a blockchain costs a small fee called gas. A wallet I fund submits the transaction and pays it, up to a fixed budget. After that, mints move to a free test network."
      >
        <div className={`${card} w-72 px-5 py-2 text-sm`}>
          <Line label="Ticket" value="$0.00" />
          <Line label="Network fee" value="Paid by TicketPass" />
          <Line label="You pay" value="$0.00" strong />
        </div>
      </Step>

      <Step
        title="Anyone can check who owns it"
        body="Your ticket comes with a QR code that names the token and its owner. A door person can look up that claim on the public record without calling me or trusting a screenshot."
      >
        <div className={`${card} flex items-center gap-5 p-5`}>
          <QRCodeSVG
            value={`TicketPass sample: token 1, owner ${SAMPLE_OWNER}`}
            size={104}
            fgColor="#181d27"
          />
          <div className="text-[13px]">
            <p className="text-muted">Owner on record</p>
            <p className="mt-0.5 font-mono">{SAMPLE_OWNER}</p>
            <p className="mt-3 inline-flex items-center gap-1.5 font-medium text-emerald-700">
              <BadgeCheck className="size-4" /> Matches
            </p>
          </div>
        </div>
      </Step>

      <Step
        title="You can send it to someone else"
        body="Transfers go straight from your wallet to theirs. This is the one step where you pay the network fee yourself, because only you can move your ticket."
      >
        <div className="relative w-64 sm:w-72">
          <TicketStub event={EVENTS[1]} compact />
          <div
            className={`${card} absolute -bottom-7 left-1/2 flex -translate-x-1/2 items-center gap-2.5 !rounded-full px-4 py-2 font-mono text-xs whitespace-nowrap`}
          >
            {SAMPLE_OWNER}
            <ArrowRight className="size-3.5 text-accent" />
            {SAMPLE_RECIPIENT}
          </div>
        </div>
      </Step>
    </ul>
  );
}

function Step({ title, body, children }: { title: string; body: string; children: ReactNode }) {
  return (
    <li>
      <div
        className="grid h-64 place-items-center overflow-hidden rounded-2xl bg-surface sm:h-72"
        aria-hidden
      >
        {children}
      </div>
      <h3 className="mt-5 text-lg font-medium tracking-tight">{title}</h3>
      <p className="mt-1 leading-relaxed text-pretty text-muted">{body}</p>
    </li>
  );
}

function Line({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div
      className={`flex justify-between gap-6 border-line py-3 not-first:border-t ${strong ? "font-medium" : ""}`}
    >
      <span className={strong ? "" : "text-muted"}>{label}</span>
      <span className="tabular-nums">{value}</span>
    </div>
  );
}
