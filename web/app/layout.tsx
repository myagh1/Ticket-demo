import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";

import { gutter } from "@/components/layout";
import { Nav } from "@/components/Nav";
import { Providers } from "@/components/Providers";

import "./globals.css";

// The optical size axis gives headings the tighter "Inter Display" cut.
const inter = Inter({ variable: "--font-inter", subsets: ["latin"], axes: ["opsz"] });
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
          <main className="mx-auto w-full max-w-[76rem] flex-1 border-line xl:border-x">
            {children}
          </main>
          <footer className="border-t border-line">
            <div
              className={`mx-auto grid max-w-[76rem] gap-x-12 gap-y-3 border-line py-10 text-[13px] leading-relaxed text-muted lg:grid-cols-12 xl:border-x ${gutter}`}
            >
              <p className="font-medium text-ink lg:col-span-7">
                Tickets grant no real-world admission.
              </p>
              <p className="lg:col-span-5">
                Independent smart-contract demonstration. Not affiliated with or endorsed by the
                University of Florida, Howdy&apos;s, or Pi Kappa Alpha.
              </p>
            </div>
          </footer>
        </Providers>
      </body>
    </html>
  );
}
