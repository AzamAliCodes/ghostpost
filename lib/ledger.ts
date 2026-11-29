// Every real route in the town, with a title and alias words for the matcher.
export type LedgerEntry = { href: string; title: string; blurb: string; aliases: string[] };

export const ledger: LedgerEntry[] = [
  { href: "/", title: "Home", blurb: "The Tidepool Forwarding Office", aliases: ["home", "index", "start", "main", "office"] },
  { href: "/letters", title: "Letters", blurb: "Notes from the counter", aliases: ["letters", "blog", "posts", "post", "news", "articles", "writing"] },
  { href: "/stamps", title: "Stamps", blurb: "The office stamp collection", aliases: ["stamps", "gallery", "work", "projects", "portfolio", "collection"] },
  { href: "/tide-chart", title: "Tide Chart", blurb: "When the office is open", aliases: ["tide", "chart", "hours", "schedule", "calendar", "events", "times"] },
  { href: "/about", title: "About", blurb: "Who runs the counter", aliases: ["about", "team", "story", "inkwell", "us", "info"] },
  { href: "/contact", title: "Contact", blurb: "Leave a note at the counter", aliases: ["contact", "mail", "email", "help", "support", "write"] },
];
