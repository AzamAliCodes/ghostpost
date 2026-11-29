// Everything the office remembers lives in this browser only.
// Read these only after mount (useEffect) so server and client HTML match.

const KEY = "rts:v1";

export type StampRecord = { path: string; at: string };
export type Saved = {
  visits: number;
  stamps: StampRecord[];
  lang?: "en" | "hi";
  sound?: boolean;
  calm?: boolean;
  notes?: string[];
};

const EMPTY: Saved = { visits: 0, stamps: [] };

export function load(): Saved {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return { ...EMPTY };
    const v = JSON.parse(raw) as Partial<Saved>;
    return {
      visits: typeof v.visits === "number" ? v.visits : 0,
      stamps: Array.isArray(v.stamps) ? v.stamps.filter((s) => s && typeof s.path === "string").slice(0, 40) : [],
      lang: v.lang === "hi" || v.lang === "en" ? v.lang : undefined,
      // undefined = never chosen (sound starts on, silent until the first click)
      sound: typeof v.sound === "boolean" ? v.sound : undefined,
      calm: v.calm === true,
      notes: Array.isArray(v.notes) ? v.notes.filter((n) => typeof n === "string").slice(0, 20) : [],
    };
  } catch {
    return { ...EMPTY };
  }
}

export function save(patch: Partial<Saved>): Saved {
  const next = { ...load(), ...patch };
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* private mode or full: the office just forgets */
  }
  return next;
}

/** Count this visit and file this path as a stamp. Returns the new record and whether the stamp is new. */
export function recordVisit(path: string, at: string): { saved: Saved; isNew: boolean } {
  const cur = load();
  const isNew = !cur.stamps.some((s) => s.path === path);
  const stamps = isNew ? [{ path, at }, ...cur.stamps].slice(0, 40) : cur.stamps;
  return { saved: save({ visits: cur.visits + 1, stamps }), isNew };
}
