// Every real page on the site, with a title and extra words the search and the
// 404 guesses can match (including a few Hindi ones).
export type LedgerEntry = { href: string; title: string; blurb: string; aliases: string[] };

export const ledger: LedgerEntry[] = [
  { href: "/", title: "Home", blurb: "The front door", aliases: ["home", "index", "start", "main", "office", "letters", "letter", "blog", "posts", "post", "news", "articles", "notes", "घर", "पत्र"] },
  { href: "/#stamps", title: "Stamps", blurb: "A stamp for every status code", aliases: ["stamps", "stamp", "gallery", "work", "projects", "portfolio", "collection", "codes", "status", "टिकटें"] },
  { href: "/#about", title: "About", blurb: "Who we are, hours, contact", aliases: ["about", "team", "story", "us", "info", "hours", "time", "times", "schedule", "open", "tide", "chart", "contact", "mail", "email", "help", "support", "write", "परिचय", "समय", "संपर्क"] },
];
