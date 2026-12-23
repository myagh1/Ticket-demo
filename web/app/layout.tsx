import type { Metadata } from "next";
import { DM_Sans, IBM_Plex_Mono } from "next/font/google";
import Link from "next/link";

import { Nav } from "@/components/Nav";
import { Providers } from "@/components/Providers";

import "./globals.css";

const sans = DM_Sans({ variable: "--font-dm-sans", subsets: ["latin"], axes: ["opsz"] });
const mono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: { default: "TicketPass: event tickets on a smart contract", template: "%s · TicketPass" },
  description:
    "A working demo of event tickets issued by a smart contract on Base. Mint one for free, check who owns it, or send it on.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <a
          href="#main-content"
          className="fixed top-3 left-3 z-50 -translate-y-20 rounded-full bg-accent px-5 py-2.5 text-[15px] font-medium text-white focus:translate-y-0"
        >
          Skip to main content
        </a>
        <Providers>
          <Nav />
          <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
            {children}
          </main>
          <footer className="border-t border-line">
            <div className="shell flex flex-col justify-between gap-x-14 gap-y-5 py-12 text-sm leading-relaxed text-muted md:flex-row">
              <Link href="/" className="text-base font-semibold tracking-tight text-ink">
                TicketPass
              </Link>
              <div className="max-w-lg space-y-1">
                <p className="font-medium text-ink">
                  These tickets won&apos;t get you into a real event.
                </p>
                <p>
                  TicketPass is an independent smart contract demo. It is not affiliated with or
                  endorsed by the University of Florida, Howdy&apos;s, or Pi Kappa Alpha.
                </p>
              </div>
            </div>
          </footer>
        </Providers>
      </body>
    </html>
  );
}
