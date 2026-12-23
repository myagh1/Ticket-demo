import { QRCodeSVG } from "qrcode.react";
import type { CSSProperties } from "react";

import { useStatus } from "@/hooks/useStatus";
import type { TicketEvent } from "@/lib/events";
import { NETWORKS, tokenUrl } from "@/lib/networks";
import type { NetworkName } from "@/lib/sponsorship";

/** Shared with the flip side of the hero pass, so both faces are the same shape. */
export const ticketShape = "aspect-square sm:aspect-[15/8]";

/**
 * A ticket drawn in HTML. Type is sized in container units, so it scales like artwork; `compact`
 * leaves out the fine print for thumbnails. The network defaults to the one minting now.
 */
export function TicketStub({
  event,
  network,
  compact = false,
}: {
  event: TicketEvent;
  network?: NetworkName;
  compact?: boolean;
}) {
  const { data: status } = useStatus();
  const shownNetwork = network ?? status?.activeNetwork;
  const contract = shownNetwork && status?.contracts[shownNetwork];
  const colors = { "--event": event.color, "--event-soft": event.tint } as CSSProperties;

  return (
    <div
      style={colors}
      className={`@container w-full drop-shadow-[0_8px_16px_rgb(42_54_102/0.13)] ${compact ? "aspect-[2/1]" : ticketShape}`}
    >
      <div className="ticket-cut flex h-full overflow-hidden rounded-[2cqw] bg-white text-ink [--cut:73%] [--notch:2.4cqw]">
        <div className="relative flex w-[73%] flex-col justify-between overflow-hidden border-t-[max(2px,0.7cqw)] border-(--event) p-[4.4cqw]">
          <div
            className="rosette -right-[14cqw] -bottom-[24cqw] w-[58cqw] bg-(--event)/10"
            aria-hidden
          />
          {!compact && (
            <p className="relative flex items-center justify-between gap-2 text-[max(10px,1.9cqw)] font-medium">
              <span className="flex items-center gap-[1cqw] rounded-full bg-(--event-soft) px-[2cqw] py-[0.8cqw] whitespace-nowrap text-(--event)">
                <span className="size-[max(5px,1cqw)] rounded-full bg-(--event)" aria-hidden />
                {event.pass}
              </span>
              <span className="font-mono font-normal whitespace-nowrap text-muted">
                ERC-1155<span className="hidden @md:inline"> · Base</span>
              </span>
            </p>
          )}
          <div className="relative">
            <p
              className={`leading-[1.05] font-semibold tracking-[-0.022em] ${compact ? "text-[8.6cqw]" : "text-[7.6cqw]"}`}
            >
              {event.name}
            </p>
            <p
              className={`mt-[1cqw] text-(--event) ${compact ? "text-[4.8cqw]" : "text-[max(13px,3.1cqw)]"}`}
            >
              {event.subtitle}
            </p>
          </div>
          {compact ? (
            <p className="relative border-t border-line pt-[2.4cqw] text-[3.9cqw] leading-snug text-muted">
              <span className="font-medium text-ink">{event.date}</span>
              <br />
              {event.venue}
            </p>
          ) : (
            <>
              <dl className="relative grid grid-cols-2 gap-x-[3cqw] gap-y-[1.4cqw] border-t border-line pt-[2cqw] text-[max(11px,2.05cqw)] leading-snug">
                <Detail label="Date" value={event.date} />
                <Detail label="Entry / seat" value={event.entry} />
                <Detail label="Venue" value={event.venue} />
                <Detail label="Access" value={event.access} />
              </dl>
              <p className="relative flex justify-between gap-2 border-t border-line pt-[1.6cqw] text-[max(10px,1.75cqw)] text-muted">
                <span>
                  Transferable<span className="hidden @md:inline"> · Ownership on-chain</span>
                </span>
                <span className="font-mono text-ink">Token #{event.id}</span>
              </p>
            </>
          )}
        </div>

        <div className="relative flex w-[27%] flex-col items-center justify-between border-l-[max(1.5px,0.3cqw)] border-dashed border-(--event)/35 bg-(--event-soft) px-[2cqw] py-[4.4cqw] text-center text-[max(10px,1.85cqw)] leading-snug">
          {!compact && <p className="font-medium text-(--event)">Admit one</p>}
          <div
            className={`grid aspect-square place-items-center rounded-[1.4cqw] bg-white p-[1.3cqw] ${compact ? "my-auto w-[19cqw]" : "w-[max(64px,15cqw)]"}`}
          >
            {shownNetwork && contract && (
              <QRCodeSVG
                value={tokenUrl(shownNetwork, contract, event.id)}
                fgColor="#181d27"
                className="size-full"
                title={`QR code linking to token ${event.id} on BaseScan`}
              />
            )}
          </div>
          {!compact && (
            <>
              <dl className="w-full space-y-[1.2cqw]">
                <div className="border-b border-(--event)/15 pb-[1.2cqw]">
                  <dt className="text-muted">Serial</dt>
                  <dd className="font-mono text-[max(9px,1.7cqw)]">{event.serial}</dd>
                </div>
                <Detail
                  label="Network"
                  value={shownNetwork ? NETWORKS[shownNetwork].label : "Checking…"}
                />
                <div>
                  <dt className="text-muted">Mint fee</dt>
                  <dd className="font-medium text-(--event)">$0.00</dd>
                </div>
              </dl>
              <p className="font-mono text-[max(9px,1.55cqw)] text-muted">TicketPass.sol</p>
            </>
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
