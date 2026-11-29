"use client";

import { useEffect, useState } from "react";
import { GHOSTS } from "@/lib/ghosts";
import { useOffice } from "./OfficeContext";
import s from "./office.module.css";

// The first two seconds: every ghost in the office pops out of the middle,
// spins outward and floats away, then the page's own ghost is left waiting.
// Decorative only (aria-hidden, no pointer events, no sound), runs once per
// page view, and never runs with reduced motion or "Less motion".
export function GhostBurst() {
  const { still } = useOffice();
  const [run, setRun] = useState(0); // 0 = not showing; each new run restarts the animation

  // On page load, and again when sound is switched on (so the first thing you hear is the burst).
  useEffect(() => {
    let id = 0;
    const play = () => {
      if (still()) return;
      setRun((r) => r + 1);
      window.clearTimeout(id);
      id = window.setTimeout(() => setRun(0), 3600);
    };
    play();
    window.addEventListener("ghost-burst", play);
    return () => {
      window.removeEventListener("ghost-burst", play);
      window.clearTimeout(id);
    };
  }, [still]);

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
