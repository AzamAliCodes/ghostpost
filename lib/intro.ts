// The code pages' stamp intro. Anything that should wait for it to be gone
// (the Boo blast and its sound) waits on `introGone`. One per page load.
let release: () => void = () => {};
let waiting = false;

export const introGone = new Promise<void>((r) => {
  release = r;
});

/** Called by CodeIntro when it appears: from now on, Boo waits for it. */
export function introShowing() {
  waiting = true;
}

/** Called by CodeIntro the moment it has finished fading away. */
export function introDone() {
  waiting = false;
  release();
}

/** Run `fn` now, or right after the intro has gone if one is showing. */
export function afterIntro(fn: () => void) {
  if (waiting) void introGone.then(fn);
  else fn();
}

// The Boo (blast + "wooo") belongs to opening the site: a reload, or arriving
// from somewhere else (typed address, bookmark, another site). Moving between
// our own pages never repeats it, even when that is a full page load.
let fresh: boolean | null = null;
/** Error pages (the 404 and every status-code page) always get their Boo. */
export function booAlways() {
  fresh = true;
}
export function booThisLoad(): boolean {
  if (fresh !== null) return fresh;
  const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
  if (nav?.type === "reload") return (fresh = true);
  if (nav?.type === "back_forward") return (fresh = false);
  try {
    fresh = !document.referrer || new URL(document.referrer).origin !== location.origin;
  } catch {
    fresh = true;
  }
  return fresh;
}

// Has the visitor clicked or pressed a key on THIS page? (The browser also
// counts the click on another page that brought them here; that one must not
// cancel this page's Boo, so we track our own.)
let interacted = false;
if (typeof window !== "undefined") {
  const mark = () => {
    interacted = true;
  };
  window.addEventListener("pointerdown", mark, true);
  window.addEventListener("keydown", mark, true);
}
export const interactedHere = () => interacted;
