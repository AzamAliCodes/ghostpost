"use client";

import { useState } from "react";
import * as sound from "@/lib/sound";
import type { Ghost } from "@/lib/ghosts";
import s from "./site.module.css";

// The page's ghost. Click it and it laughs (if sound is on) and wiggles.
export function PageGhost({ ghost }: { ghost: Ghost }) {
  const [n, setN] = useState(0);
  return (
    <button
      type="button"
      className={s.pageGhost}
      data-wiggle={n === 0 ? undefined : n % 2}
      aria-label="Poke the ghost"
      onClick={() => {
        setN((v) => v + 1);
        sound.playClip(sound.CLIPS.laugh, 0.75);
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={ghost.src} width={ghost.w} height={ghost.h} alt={ghost.alt} />
    </button>
  );
}
