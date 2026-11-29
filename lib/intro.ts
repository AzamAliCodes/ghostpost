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
