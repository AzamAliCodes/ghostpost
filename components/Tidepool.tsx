"use client";

import { useMemo } from "react";
import { fnv1a } from "@/lib/hash";
import { growShell } from "@/lib/shell";
import { useOffice } from "./OfficeContext";
import { Shell } from "./Shell";
import s from "./office.module.css";

// The tidepool the stamp sits in: layered paper-cutout rocks and pencil
// ripples in strawberry ink (no blue, no green). Decorative only.
export function TidepoolScene() {
  return (
    <svg className={s.scene} viewBox="0 0 400 170" preserveAspectRatio="xMidYMax meet" aria-hidden="true" focusable="false">
      <g className={s.ripples} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeDasharray="10 7">
        <path d="M-40 70 q 25 -8 50 0 t 50 0 t 50 0 t 50 0 t 50 0 t 50 0 t 50 0 t 50 0 t 50 0 t 50 0" />
        <path d="M-20 96 q 25 -8 50 0 t 50 0 t 50 0 t 50 0 t 50 0 t 50 0 t 50 0 t 50 0 t 50 0" opacity="1" />
        <path d="M-60 122 q 25 -8 50 0 t 50 0 t 50 0 t 50 0 t 50 0 t 50 0 t 50 0 t 50 0 t 50 0 t 50 0" />
      </g>
      {/* paper-cutout rocks: an offset shadow layer, then the cutout */}
      <g stroke="#542430" strokeWidth="2.4" strokeLinejoin="round">
        <path d="M-4 170 C 0 130 24 104 58 108 C 86 112 98 136 104 170 Z" fill="#e5ab9e" stroke="none" transform="translate(5 4)" />
        <path d="M-4 170 C 0 130 24 104 58 108 C 86 112 98 136 104 170 Z" fill="#f5c3b2" />
        <path d="M300 170 C 304 140 330 120 362 124 C 392 128 404 150 404 170 Z" fill="#e5ab9e" stroke="none" transform="translate(5 4)" />
        <path d="M300 170 C 304 140 330 120 362 124 C 392 128 404 150 404 170 Z" fill="#b87579" />
        <path d="M96 170 C 100 152 116 144 132 148 C 146 152 150 162 150 170 Z" fill="#ffe1cf" />
        <path d="M262 170 C 264 158 276 152 288 155 C 298 158 300 165 300 170 Z" fill="#ffe1cf" />
      </g>
      {/* kelp in wax, a starfish, pebbles */}
      <g fill="none" stroke="#b87579" strokeWidth="3" strokeLinecap="round" className={s.kelp}>
        <path d="M30 112 c -8 -14 8 -22 0 -38 c -6 -12 4 -18 2 -26" />
        <path d="M44 110 c 6 -12 -6 -20 2 -32" />
      </g>
      <path d="M352 118 l4 -10 l4 10 l10 1 l-8 6 l3 10 l-9 -6 l-9 6 l3 -10 l-8 -6 z" fill="#f5c3b2" stroke="#542430" strokeWidth="2" strokeLinejoin="round" />
      <g fill="#ffe1cf" stroke="#542430" strokeWidth="1.6">
        <ellipse cx="170" cy="164" rx="7" ry="4" />
        <ellipse cx="240" cy="166" rx="5" ry="3" />
        <ellipse cx="226" cy="162" rx="4" ry="2.5" />
      </g>
    </svg>
  );
}

// After the shell whispers, the crab that moved walks past wearing its new
// shell (the best guess). Which side it comes from, and when, is seeded by
// the lost path, so every address gets its own little visit.
export function MovedCrab() {
  const { path, best, listen } = useOffice();
  const spec = useMemo(() => growShell(best.href), [best.href]);
  const h = fnv1a(path);
  const fromLeft = h % 2 === 0;
  const delay = 150 + ((h >>> 3) % 600);
  if (listen !== "heard") return null;
  return (
    <div
      className={`${s.crab} ${fromLeft ? s.crabLeft : s.crabRight}`}
      style={{ animationDelay: `${delay}ms` }}
      aria-hidden="true"
    >
      <svg className={s.crabLegs} viewBox="0 0 60 20" focusable="false">
        <g stroke="#542430" strokeWidth="2.6" strokeLinecap="round" fill="none">
          <path d="M18 4 l-8 10 M24 4 l-6 12 M36 4 l6 12 M42 4 l8 10" />
        </g>
      </svg>
      <Shell spec={spec} occupied className={s.crabShell} />
    </div>
  );
}
