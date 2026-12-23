import type { ReactNode } from "react";

/** The opening block of a page. The introduction sits low and to the right of the title. */
export function PageHeader({
  title,
  dark = false,
  children,
}: {
  title: string;
  dark?: boolean;
  children: ReactNode;
}) {
  return (
    <header className={`relative overflow-hidden ${dark ? "band" : ""}`}>
      {dark && (
        <div className="rosette -top-40 -right-32 w-[34rem] bg-canvas/15 sm:w-[42rem]" aria-hidden />
      )}
      <div className="shell relative grid gap-x-10 gap-y-8 py-16 sm:py-24 lg:grid-cols-12">
        <h1 className="type-display lg:col-span-9">{title}</h1>
        <div
          className={`max-w-md text-[17px] leading-relaxed text-pretty lg:col-span-5 lg:col-start-8 ${dark ? "text-canvas/75" : "text-muted"}`}
        >
          {children}
        </div>
      </div>
    </header>
  );
}

/** A two-digit marker for items that are read in order. */
export function Index({ value, className = "text-accent" }: { value: number; className?: string }) {
  return <span className={`type-index ${className}`}>{String(value).padStart(2, "0")}</span>;
}
