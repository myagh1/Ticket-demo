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
  { href: "/tickets", label: "My Tickets" },
] as const;

export function Nav() {
  const pathname = usePathname();
  const { data } = useStatus();

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-canvas/85 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-5 py-3">
        <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
          <span className="grid size-7 place-items-center rounded-lg bg-ink text-white">
            <Ticket className="size-4" aria-hidden />
          </span>
          TicketPass
        </Link>
        <ul className="order-3 flex gap-1 text-sm sm:order-none">
          {LINKS.map(({ href, label }) => (
            <li key={href}>
              <Link
                href={href}
                aria-current={pathname === href ? "page" : undefined}
                className="block rounded-md px-2 py-1.5 whitespace-nowrap text-muted transition-colors hover:text-ink aria-[current=page]:bg-ink/5 aria-[current=page]:text-ink sm:px-3"
              >
                {label}
              </Link>
            </li>
          ))}
        </ul>
        {/* On small screens the pill moves to the second row, beside the links. */}
        {data && (
          <span className="order-4 ml-auto flex items-center gap-2 rounded-full border border-line bg-white px-3 py-1 text-xs font-medium sm:order-none">
            <span
              className={`size-1.5 rounded-full ${data.activeNetwork === "base" ? "bg-emerald-500" : "bg-amber-500"}`}
              aria-hidden
            />
            <span className="hidden md:inline">{NETWORKS[data.activeNetwork].label}</span>
            <span className="md:hidden">{data.activeNetwork === "base" ? "Base" : "Sepolia"}</span>
          </span>
        )}
        <div className={`order-2 ml-auto sm:order-none ${data ? "sm:ml-0" : ""}`}>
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
