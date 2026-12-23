/** Button styles, kept out of the client-only ui module so server pages can use them too. */

export const primaryButton =
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[3px] [&_svg]:shrink-0 bg-accent px-5 py-3 text-sm font-semibold text-white transition hover:bg-accent-hover active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50";

export const secondaryButton =
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[3px] [&_svg]:shrink-0 border border-ink/20 bg-white px-5 py-3 text-sm font-semibold text-ink transition hover:border-ink/60 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50";
