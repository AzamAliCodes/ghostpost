import { ledger, type LedgerEntry } from "./ledger";

// Forwarding guesses: score every real route against the lost path.
//   score = 0.6 * similarity + 0.4 * word overlap
// similarity: best 1 - distance / longer length between any path word and any
//   route word (slug, title and aliases), using optimal string alignment so a
//   swapped pair of letters ("abuot", "blgo") costs 1.
// word overlap: share of path words that closely match some route word.

export type Guess = LedgerEntry & { score: number };

export const CONFIDENT = 0.7;

const EXTENSIONS = /\.(html?|php|aspx?|jsp|cgi|md|txt)$/;

export function pathWords(path: string): string[] {
  const clean = path
    .toLowerCase()
    .split(/[?#]/)[0]
    .replace(/\/+$/, "")
    .replace(EXTENSIONS, "");
  return clean
    .split(/[\/\-_.\s+~%]+/)
    .filter((w) => w.length > 0 && !/^\d+$/.test(w));
}

function osa(a: string, b: string): number {
  const m = a.length, n = b.length;
  if (!m) return n;
  if (!n) return m;
  const d: number[][] = Array.from({ length: m + 1 }, (_, i) => {
    const row = new Array<number>(n + 1).fill(0);
    row[0] = i;
    return row;
  });
  for (let j = 0; j <= n; j++) d[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      }
    }
  }
  return d[m][n];
}

function similarity(a: string, b: string): number {
  const longer = Math.max(a.length, b.length);
  return longer === 0 ? 1 : 1 - osa(a, b) / longer;
}

function routeWords(r: LedgerEntry): string[] {
  const slug = r.href === "/" ? [] : pathWords(r.href);
  const title = r.title.toLowerCase().split(/\s+/);
  // Joined forms too, so "/tidechart" still finds "/tide-chart".
  return Array.from(new Set([...slug, slug.join(""), ...title, ...r.aliases].filter(Boolean)));
}

const CLOSE = 0.75;

export function scoreRoute(words: string[], r: LedgerEntry): number {
  if (words.length === 0) return 0;
  const rw = routeWords(r);
  let best = 0;
  let close = 0;
  for (const w of words) {
    let wBest = 0;
    for (const x of rw) wBest = Math.max(wBest, similarity(w, x));
    best = Math.max(best, wBest);
    if (wBest >= CLOSE) close++;
  }
  return 0.6 * best + 0.4 * (close / words.length);
}

/** Every route, best first. Ties keep ledger order. */
export function rankRoutes(path: string): Guess[] {
  const words = pathWords(path);
  return ledger
    .map((r, i) => ({ ...r, score: scoreRoute(words, r), i }))
    .sort((a, b) => b.score - a.score || a.i - b.i)
    .map(({ i: _i, ...g }) => g);
}

/** Top 3 real routes, best first, plus Home as a fourth if it didn't make it. */
export function matchRoutes(path: string): { guesses: Guess[]; home: Guess | null; confident: boolean } {
  const ranked = rankRoutes(path);
  const guesses = ranked.slice(0, 3);
  const home = guesses.some((g) => g.href === "/") ? null : ranked.find((g) => g.href === "/") ?? null;
  return { guesses, home, confident: guesses[0].score >= CONFIDENT };
}
