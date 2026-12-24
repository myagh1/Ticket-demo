/** Button styles, kept out of the client-only ui module so server pages can use them too. */

const base =
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full px-5 py-2.5 text-[15px] font-medium transition pointer-fine:active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 [&_svg]:shrink-0";

export const primaryButton = `${base} bg-accent text-white hover:bg-accent-hover`;

export const secondaryButton = `${base} border border-line bg-white text-ink hover:border-[#c9ced8] hover:bg-surface`;
