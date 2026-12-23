"use client";

import { Check, Copy, ExternalLink } from "lucide-react";
import { useState, type ReactNode } from "react";

export const primaryButton =
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg [&_svg]:shrink-0 bg-accent px-5 py-2.5 text-sm font-medium text-white transition hover:bg-accent-hover active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50";

export const secondaryButton =
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg [&_svg]:shrink-0 border border-line bg-white px-5 py-2.5 text-sm font-medium text-ink transition hover:border-ink/25 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50";

export function ExplorerLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="inline-flex items-center gap-1 text-accent underline-offset-4 hover:underline"
    >
      {children}
      <ExternalLink className="size-3.5 shrink-0" aria-hidden />
    </a>
  );
}

export function CopyButton({ value, label = "Copy" }: { value: string; label?: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard access can be denied; the value stays selectable on screen.
    }
  }

  return (
    <button type="button" onClick={copy} className={secondaryButton}>
      {copied ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />}
      {copied ? "Copied" : label}
    </button>
  );
}
