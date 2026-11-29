"use client";

import { useEffect, useState } from "react";
import { en } from "@/lib/i18n";
import { localPostmark } from "@/lib/dates";
import s from "./office.module.css";

// The round postmark. The server prints today's date (India time) so the stamp
// works without JavaScript; after the page opens it switches to the visitor's
// own day and month, wherever they are.
export function Postmark({ path, serverDate, code = 404 }: { path: string; serverDate: string; code?: number }) {
  const [date, setDate] = useState(serverDate);
  useEffect(() => setDate(localPostmark()), []);
  const ring = en.postmark(path, date);
  const [day, mon, year] = date.split(" ");
  const font = { fontFamily: "var(--font-mono), 'IBM Plex Mono', monospace" };
  return (
    <>
      <svg className={s.postmark} viewBox="0 0 140 140" aria-hidden="true">
        <defs>
          <path id="postmark-ring" d="M70 70m-51 0a51 51 0 1 1 102 0a51 51 0 1 1 -102 0" />
        </defs>
        <g fill="none" stroke="currentColor" strokeWidth="2.2">
          <circle cx="70" cy="70" r="62" />
          <circle cx="70" cy="70" r="40" />
        </g>
        <text fill="currentColor" style={font} fontWeight="600" fontSize="9.5" letterSpacing="0.5">
          <textPath href="#postmark-ring" startOffset="50%" textAnchor="middle">{ring}</textPath>
        </text>
        {/* the page's own status code, with the visitor's date under it */}
        <text x="70" y="70" textAnchor="middle" fill="currentColor" fontFamily="Georgia, serif" fontWeight="700" fontSize="24">{code}</text>
        <g fill="currentColor" style={font} fontWeight="600" textAnchor="middle">
          <text x="70" y="86" fontSize="10.5">{day} {mon} {year}</text>
        </g>
      </svg>
      <figcaption className={s.srOnly}>
        {en.heroStamp}. Postmarked {code}, {ring}
      </figcaption>
    </>
  );
}
