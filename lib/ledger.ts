// Every real page on the site, with a title and extra words the search and the
// 404 guesses can match (including a few Hindi and Tamil ones).
export type LedgerEntry = { href: string; title: string; blurb: string; aliases: string[] };

export const ledger: LedgerEntry[] = [
  { href: "/", title: "Home", blurb: "The front door", aliases: ["home", "index", "start", "main", "office", "घर", "முகப்பு"] },
  { href: "/letters", title: "Letters", blurb: "Short notes from us", aliases: ["letters", "letter", "blog", "posts", "post", "news", "articles", "writing", "पत्र", "கடிதங்கள்"] },
  { href: "/stamps", title: "Stamps", blurb: "Ghosts we've found", aliases: ["stamps", "stamp", "gallery", "work", "projects", "portfolio", "collection", "टिकटें", "முத்திரைகள்"] },
  { href: "/hours", title: "Hours", blurb: "When we're open", aliases: ["hours", "time", "times", "schedule", "open", "calendar", "tide", "chart", "समय", "நேரம்"] },
  { href: "/about", title: "About", blurb: "Who we are", aliases: ["about", "team", "story", "us", "info", "परिचय"] },
  { href: "/contact", title: "Contact", blurb: "Say hello", aliases: ["contact", "mail", "email", "help", "support", "write", "संपर्क", "தொடர்பு"] },
];
