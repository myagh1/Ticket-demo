import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";

import { Nav } from "@/components/Nav";
import { Providers } from "@/components/Providers";

import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const jetbrainsMono = JetBrains_Mono({ variable: "--font-jetbrains-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "TicketPass — On-chain event tickets", template: "%s · TicketPass" },
  description: "Mint a real NFT event ticket on Base for free.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <Providers>
          <Nav />
          <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-12 sm:py-16">{children}</main>
          <footer className="space-y-1 border-t border-line px-5 py-6 text-center text-xs text-muted">
            <p>Tickets grant no real-world admission.</p>
            <p>
              Independent smart-contract demonstration. Not affiliated with or endorsed by the
              University of Florida, Howdy&apos;s, or Pi Kappa Alpha.
            </p>
          </footer>
        </Providers>
      </body>
    </html>
  );
}
