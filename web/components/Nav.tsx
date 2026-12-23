"use client";

import { ConnectButton } from "@rainbow-me/rainbowkit";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { useStatus } from "@/hooks/useStatus";
import { NETWORKS } from "@/lib/networks";

const LINKS = [
  { href: "/", label: "Overview" },
  { href: "/mint", label: "Mint" },
  { href: "/smart-contracts", label: "Smart contracts" },
  { href: "/tickets", label: "My tickets" },
] as const;

/** A ticket with its stub torn a little loose. The stub lifts away on hover. */
function Mark() {
  return (
    <svg viewBox="0 0 30 20" className="h-5 w-[1.875rem] overflow-visible" aria-hidden>
      <path
        d="M1 0h14.5a3 3 0 0 0 3 3v14a3 3 0 0 0-3 3H1a1 1 0 0 1-1-1V1a1 1 0 0 1 1-1z"
        className="fill-accent"
      />
      <path
        d="M23.5 0H29a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1h-5.5a3 3 0 0 0-3-3V3a3 3 0 0 0 3-3z"
        className="origin-bottom-left fill-[#aab5f6] transition-transform duration-300 [transform-box:fill-box] group-hover:rotate-12"
      />
    </svg>
  );
}

export function Nav() {
  const pathname = usePathname();
  const { data } = useStatus();

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-white/90 backdrop-blur">
      <nav className="shell flex flex-wrap items-center gap-x-5 md:h-[4.5rem] md:flex-nowrap lg:gap-x-8">
        <Link href="/" className="group flex h-14 items-center gap-2.5 text-lg font-semibold tracking-tight">
          <Mark />
          TicketPass
        </Link>
        <ul className="order-3 flex w-full justify-between text-[13px] sm:justify-start sm:gap-6 sm:text-sm md:order-none md:h-full md:w-auto md:gap-5 lg:gap-7">
          {LINKS.map(({ href, label }) => (
            <li key={href} className="md:h-full">
              <Link
                href={href}
                aria-current={pathname === href ? "page" : undefined}
                className="-mb-px flex h-10 items-center border-b-2 border-transparent font-medium whitespace-nowrap text-muted transition-colors hover:text-ink aria-[current=page]:border-accent aria-[current=page]:text-ink md:h-[calc(100%+1px)]"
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
            label="Connect wallet"
            showBalance={false}
            chainStatus={{ smallScreen: "none", largeScreen: "icon" }}
            accountStatus="address"
          />
        </div>
      </nav>
    </header>
  );
}
