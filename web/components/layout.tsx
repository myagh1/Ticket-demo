import type { ReactNode } from "react";

/** Horizontal padding shared by the header, every section, and the footer. */
export const gutter = "px-5 sm:px-10";

/** The opening block of a page: its title on the left, a short introduction on the right. */
export function PageHeader({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <header
      className={`grid gap-x-12 gap-y-6 border-b border-line py-14 sm:py-20 lg:grid-cols-12 lg:items-end ${gutter}`}
    >
      <h1 className="type-display lg:col-span-7">{title}</h1>
      <div className="max-w-md leading-relaxed text-muted lg:col-span-5 lg:pb-1.5">{children}</div>
    </header>
  );
}

export function SectionHeading({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className="grid gap-x-12 gap-y-4 lg:grid-cols-12 lg:items-end">
      <h2 id={id} className="type-title lg:col-span-7">
        {title}
      </h2>
      {children && (
        <p className="max-w-md leading-relaxed text-pretty text-muted lg:col-span-5">{children}</p>
      )}
    </div>
  );
}
