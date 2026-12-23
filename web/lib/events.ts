export type TicketEvent = {
  id: 1 | 2 | 3;
  name: string;
  subtitle: string;
  pass: string;
  date: string;
  venue: string;
  /** Seat for seated events, door time otherwise. */
  entry: string;
  access: string;
  serial: string;
  image: string;
};

export const EVENTS: readonly TicketEvent[] = [
  {
    id: 1,
    name: "Gators Football",
    subtitle: "Saturday at the Swamp",
    pass: "Gameday Pass",
    date: "Sat, Oct 16, 2027",
    venue: "Ben Hill Griffin Stadium",
    entry: "Sec 28 · Row 14",
    access: "Student Section · Gate 7",
    serial: "UF-SWP-001",
    image: "/tickets/1.png",
  },
  {
    id: 2,
    name: "Howdy's",
    subtitle: "Friday Night in Midtown",
    pass: "Skip-the-Line Pass",
    date: "Fri, Oct 22, 2027",
    venue: "Howdy's · Gainesville, FL",
    entry: "Doors 9:00 PM",
    access: "Priority Entry · 21+",
    serial: "HWD-VIP-002",
    image: "/tickets/2.png",
  },
  {
    id: 3,
    name: "Piketoberfest",
    subtitle: "Annual Fall Party",
    pass: "Guest List Pass",
    date: "Sat, Oct 23, 2027",
    venue: "Fraternity Row · Gainesville",
    entry: "Doors 10:00 PM",
    access: "On-Chain QR · Verified",
    serial: "PIKE-OCT-003",
    image: "/tickets/3.png",
  },
];
