import type { TicketEvent } from "@/lib/events";

/**
 * A ticket drawn in HTML. Type is sized in container units, so it scales like artwork; `compact`
 * leaves out the fine print for thumbnails.
 */
export function TicketStub({
  event,
  compact = false,
  className = "",
}: {
  event: TicketEvent;
  compact?: boolean;
  className?: string;
}) {
  return (
    <div
      className={`@container w-full drop-shadow-[0_8px_16px_rgb(42_54_102/0.13)] ${compact ? "aspect-[2/1]" : "aspect-[5/4] sm:aspect-[2/1]"} ${className}`}
    >
      <div className="ticket-cut flex h-full overflow-hidden rounded-[2cqw] bg-white text-ink [--cut:76%] [--notch:2.6cqw]">
        <div className="relative flex w-[76%] flex-col justify-between overflow-hidden p-[5cqw]">
          <div
            className="rosette -right-[16cqw] -bottom-[24cqw] w-[62cqw] bg-accent/10"
            aria-hidden
          />
          {!compact && (
            <p className="relative flex justify-between gap-4 text-[max(11px,2cqw)] font-medium">
              {event.pass}
              <span className="font-mono font-normal text-muted">ERC-1155</span>
            </p>
          )}
          <div className="relative">
            <p className="text-[9cqw] leading-[1.05] font-semibold tracking-[-0.022em]">
              {event.name}
            </p>
            <p className={`mt-[1.2cqw] text-accent ${compact ? "text-[4.8cqw]" : "text-[max(13px,3cqw)]"}`}>
              {event.subtitle}
            </p>
          </div>
          {!compact && (
            <dl className="relative grid grid-cols-2 gap-x-[3cqw] gap-y-[1.8cqw] border-t border-line pt-[2.4cqw] text-[max(11px,2.05cqw)] leading-snug">
              <Detail label="Date" value={event.date} />
              <Detail label="Entry" value={event.entry} />
              <Detail label="Venue" value={event.venue} />
              <Detail label="Access" value={event.access} />
            </dl>
          )}
        </div>

        <div className="relative flex w-[24%] flex-col items-center justify-between overflow-hidden border-l-[max(1.5px,0.35cqw)] border-dashed border-white/60 bg-accent py-[5cqw] text-white">
          <div className="rosette top-1/2 left-1/2 w-[46cqw] -translate-1/2 bg-white/20" aria-hidden />
          {!compact && <p className="relative text-[max(10px,1.9cqw)]">Admit one</p>}
          <p className="relative my-auto text-[12cqw] leading-none font-medium tracking-tight">{event.id}</p>
          {!compact && (
            <p className="relative font-mono text-[max(9px,1.65cqw)]">{event.serial}</p>
          )}
        </div>
      </div>
    </div>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <dt className="text-muted">{label}</dt>
      <dd className="font-medium">{value}</dd>
    </div>
  );
}
