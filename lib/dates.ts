// "29 NOV 2026": the postmark date. On the server we use India time; in the
// browser, the visitor's own date replaces it as soon as the page opens.
export function postmarkDate(d: Date, timeZone?: string): string {
  return new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", year: "numeric", ...(timeZone ? { timeZone } : {}) })
    .format(d)
    .toUpperCase()
    .replace("SEPT", "SEP");
}

/** The visitor's local postmark date (browser only). */
export function localPostmark(): string {
  return postmarkDate(new Date());
}
