// Turns a lost path into a pencilled street address.
//   /blog/old-post        -> "Old Post, Blog Lane"
//   /deep/lost/page       -> "Page, Lost Lane, Deep"
//   /ghost                -> "Ghost, Tidepool"

const titleCase = (s: string) =>
  s
    .replace(/\.[a-z0-9]{1,5}$/i, "")
    .split(/[-_.+\s]+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(" ");

export function toAddress(path: string): string {
  const parts = path
    .split(/[?#]/)[0]
    .split("/")
    .map(titleCase)
    .filter(Boolean);
  if (parts.length === 0) return "No address, Tidepool";
  const [house, street, ...rest] = parts.reverse();
  if (!street) return `${house}, Tidepool`;
  return [house, `${street} Lane`, ...rest].join(", ");
}

/** Trim long paths for tight spots like the postmark ring. */
export function shorten(path: string, max: number): string {
  return path.length <= max ? path : `${path.slice(0, max - 1)}…`;
}
