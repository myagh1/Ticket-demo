import type { ReactNode } from "react";

/** The opening block of an inner page. */
export function PageHeader({ title, children }: { title: string; children: ReactNode }) {
  return (
    <header className="shell pt-14 pb-12 sm:pt-20 sm:pb-14">
      <h1 className="type-display max-w-3xl">{title}</h1>
      <div className="mt-5 max-w-xl text-lg leading-relaxed text-pretty text-muted">{children}</div>
    </header>
  );
}
