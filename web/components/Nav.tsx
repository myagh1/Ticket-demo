"use client";

import { ConnectButton } from "@rainbow-me/rainbowkit";
import { Ticket } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { useStatus } from "@/hooks/useStatus";
import { NETWORKS } from "@/lib/networks";

const LINKS = [
  { href: "/", label: "Overview" },
  { href: "/mint", label: "Mint" },
  { href: "/smart-contracts", label: "Smart Contracts" },
  { href: "/tickets", label: "My Tickets" },
] as const;

export function Nav() {
  const pathname = usePathname();
  const { data } = useStatus();

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-canvas/90 backdrop-blur">
      <nav className="mx-auto flex max-w-[76rem] flex-wrap items-center gap-x-5 px-5 sm:px-10 md:h-16 md:flex-nowrap lg:gap-x-8">
        <Link href="/" className="flex h-14 items-center gap-2.5 font-semibold tracking-tight">
          <span className="grid size-7 place-items-center rounded-md bg-ink text-white">
            <Ticket className="size-4" aria-hidden />
          </span>
          TicketPass
        </Link>
        <ul className="order-3 flex w-full justify-between text-[13px] sm:justify-start sm:gap-6 sm:text-sm md:order-none md:h-full md:w-auto md:gap-5 lg:gap-7">
          {LINKS.map(({ href, label }) => (
            <li key={href} className="md:h-full">
              <Link
                href={href}
                aria-current={pathname === href ? "page" : undefined}
                className="-mb-px flex h-10 items-center border-b-2 border-transparent whitespace-nowrap text-muted transition-colors hover:text-ink aria-[current=page]:border-ink aria-[current=page]:text-ink md:h-[calc(100%+1px)]"
              >
                {label}
              </Link>
            </li>
          ))}
        </ul>
        {/* Narrow screens have no room for this; the pages repeat it where it matters. */}
        {data && (
          <span className="ml-auto hidden shrink-0 items-center gap-2 text-[13px] whitespace-nowrap text-muted lg:flex">
            <span
              className={`size-1.5 rounded-full ${data.activeNetwork === "base" ? "bg-emerald-500" : "bg-amber-500"}`}
              aria-hidden
            />
            {NETWORKS[data.activeNetwork].label}
          </span>
        )}
        <div className={`order-2 ml-auto shrink-0 whitespace-nowrap md:order-none ${data ? "lg:ml-0" : ""}`}>
          <ConnectButton
            showBalance={false}
            chainStatus={{ smallScreen: "none", largeScreen: "icon" }}
            accountStatus="address"
          />
        </div>
      </nav>
    </header>
  );
}
