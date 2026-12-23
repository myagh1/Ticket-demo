import type { Metadata } from "next";
import { IBM_Plex_Mono, Instrument_Serif, Plus_Jakarta_Sans } from "next/font/google";
import Link from "next/link";

import { Nav } from "@/components/Nav";
import { Providers } from "@/components/Providers";

import "./globals.css";

const serif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: "400",
});
const sans = Plus_Jakarta_Sans({ variable: "--font-jakarta", subsets: ["latin"] });
const mono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: { default: "TicketPass — On-chain event tickets", template: "%s · TicketPass" },
  description: "Mint a real NFT event ticket on Base for free.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${serif.variable} ${sans.variable} ${mono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col font-sans">
        <Providers>
          <Nav />
          <main className="flex-1">{children}</main>
          <footer className="border-t border-line">
            <div
              className="shell grid gap-x-14 gap-y-6 py-12 text-[13px] leading-relaxed text-muted lg:grid-cols-12"
            >
              <Link href="/" className="font-serif text-2xl leading-none text-ink lg:col-span-7">
                TicketPass
              </Link>
              <div className="space-y-1.5 lg:col-span-5">
                <p className="font-semibold text-ink">Tickets grant no real-world admission.</p>
                <p>
                  Independent smart-contract demonstration. Not affiliated with or endorsed by the
                  University of Florida, Howdy&apos;s, or Pi Kappa Alpha.
                </p>
              </div>
            </div>
          </footer>
        </Providers>
      </body>
    </html>
  );
}
