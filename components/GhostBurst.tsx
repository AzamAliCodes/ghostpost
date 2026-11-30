"use client";

import { useCallback, useEffect, useState } from "react";
import { GHOSTS } from "@/lib/ghosts";
import { afterIntro, booAlways, booThisLoad, interactedHere } from "@/lib/intro";
import s from "./office.module.css";

// The first two seconds: every ghost in the office pops out of the middle,
// spins outward and floats away, then the page's own ghost is left waiting.
// Decorative only (aria-hidden, no pointer events, no sound), runs once per
// page view, and never runs with reduced motion or "Less motion".
// Module state lives for one page load: a refresh resets it, moving between
// pages inside the site (client navigation) does not.
let burstThisLoad = false;

/** `always`: play on every visit (error pages), not only on a reload or fresh visit (Home). */
export function GhostBurst({ always = false }: { always?: boolean }) {
  // Works on any page (the 404 and the home page), so it reads reduced motion itself.
  const still = useCallback(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches, []);
  const [run, setRun] = useState(0); // 0 = not showing; each new run restarts the animation

  // Once per real page load (first visit or refresh), not on every click between
  // pages; and again when sound is switched on, so the first thing you hear is the burst.
  useEffect(() => {
    if (always) booAlways();
    let live = true;
    const play = (first = false) => {
      if (still()) return;
      // never under a code page's stamp intro: start the moment it has gone
      afterIntro(() => {
        // marked only when it really plays (React's dev mode mounts twice and
        // drops the first mount, so marking earlier would skip the blast)
        if (!live || (first && burstThisLoad)) return;
        if (first) burstThisLoad = true;
        // The opening Boo is for arriving. If the visitor has already clicked or
        // pressed a key on this page (e.g. Ask the ghost during the stamp intro),
        // don't pop it up over what they're doing. (The click on a stamp that
        // brought them here doesn't count.)
        if (first && interactedHere()) return;
        setRun((r) => r + 1);
      });
    };
    if (!burstThisLoad && booThisLoad()) play(true);
    const onEvent = () => play();
    window.addEventListener("ghost-burst", onEvent);
    return () => {
      live = false;
      window.removeEventListener("ghost-burst", onEvent);
    };
  }, [still, always]);

  // Clear the ghosts once they have flown away.
  useEffect(() => {
    if (!run) return;
    const id = window.setTimeout(() => setRun(0), 3600);
    return () => window.clearTimeout(id);
  }, [run]);

  if (!run) return null;
  const n = GHOSTS.length * 2;
  return (
    <div className={s.burst} aria-hidden="true" key={run}>
      {Array.from({ length: n }, (_, i) => {
        const g = GHOSTS[i % GHOSTS.length];
        const angle = (i / n) * Math.PI * 2 + (i % 2 ? 0.2 : 0);
        const dist = 34 + (i % 3) * 9; // in vmin
        return (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={i}
            src={g.small}
            width={200}
            height={200}
            alt=""
            className={s.burstGhost}
            style={
              {
                "--bx": `${(Math.cos(angle) * dist).toFixed(1)}vmin`,
                "--by": `${(Math.sin(angle) * dist * 0.8).toFixed(1)}vmin`,
                "--br": `${((i * 47) % 70) - 35}deg`,
                "--bs": `${(0.7 + (i % 4) * 0.12).toFixed(2)}`,
                animationDelay: `${(i % 8) * 45}ms`,
              } as React.CSSProperties
            }
          />
        );
      })}
      <span className={s.boo}>Boo!</span>
    </div>
  );
}
