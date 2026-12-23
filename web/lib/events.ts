export type TicketEvent = {
  id: 1 | 2 | 3;
  name: string;
  subtitle: string;
  pass: string;
  date: string;
  venue: string;
  image: string;
};

export const EVENTS: readonly TicketEvent[] = [
  {
    id: 1,
    name: "City FC vs. United",
    subtitle: "Derby Night",
    pass: "Matchday Pass",
    date: "Sat, Oct 17, 2027",
    venue: "Metropolitan Stadium",
    image: "/tickets/1.png",
  },
  {
    id: 2,
    name: "The Copper Room",
    subtitle: "Friday Night",
    pass: "Skip-the-Line Pass",
    date: "Fri, Oct 23, 2027",
    venue: "218 West 4th Street",
    image: "/tickets/2.png",
  },
  {
    id: 3,
    name: "Theta House",
    subtitle: "Fall Party",
    pass: "Guest List Pass",
    date: "Sat, Oct 24, 2027",
    venue: "412 Greek Row",
    image: "/tickets/3.png",
  },
];
