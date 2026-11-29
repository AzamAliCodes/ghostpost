import { fnv1a } from "./hash";

// The cast. Every real page, letter and stamp gets its own ghost.
export type Ghost = { src: string; small: string; w: number; h: number; alt: string };

const g = (n: number, w: number, h: number, alt: string): Ghost => ({
  src: `/art/ghost-${n}.webp`,
  small: `/art/ghost-${n}-s.webp`,
  w,
  h,
  alt,
});

export const GHOSTS: Ghost[] = [
  g(1, 517, 520, "A little ghost holding a lantern"),
  g(2, 423, 520, "A ghost in a witch hat and a bow tie"),
  g(3, 442, 448, "A ghost in a knit hat with a pumpkin and a drink"),
  g(4, 468, 520, "A ghost in a witch hat riding a broom"),
  g(5, 394, 484, "A sparkly ghost hugging a pumpkin"),
  g(6, 447, 520, "A ghost in an orange beanie with a pumpkin and a drink"),
  g(7, 302, 282, "A ghost waving its arms"),
  g(8, 421, 520, "A grumpy ghost in a purple hat with a candy basket"),
  g(9, 415, 520, "A ghost in a knit hat and scarf holding a pumpkin coffee"),
];

/** A ghost picked from any text (a path, a page name). Add an offset to get a different one. */
export function ghostFor(key: string, offset = 0): Ghost {
  return GHOSTS[(fnv1a(key) + offset) % GHOSTS.length];
}

// The eight stamp addresses on the Stamps page, one per ghost. Opening one of
// these shows that same ghost on the 404 page and on its corner stamp.
export const STAMP_ADDRESSES: [string, number][] = [
  ["/home.html", 0],
  ["/old-site", 1],
  ["/stmaps", 2],
  ["/abuot", 3],
  ["/old-post", 4],
  ["/letetrs", 5],
  ["/blgo", 6],
  ["/hello-world", 7],
  ["/404", 0], // the 404 stamp on the home page (the lantern ghost, same as every 404)
];

/** The ghost for a broken link: its stamp ghost if it has one, otherwise the default (the /home.html ghost). */
export function ghostForPath(path: string): Ghost {
  const key = path.replace(/\/+$/, "").toLowerCase() || "/";
  const hit = STAMP_ADDRESSES.find(([p]) => p === key);
  return GHOSTS[hit ? hit[1] : 0];
}
