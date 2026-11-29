"use client";

import { useEffect, useState } from "react";
import { localPostmark } from "@/lib/dates";
import s from "./site.module.css";

// The page's real HTTP status code: a small stamp ("200 OK"), plus a round
// postmark with the same code and the visitor's own date (filled in after the
// page opens, so it matches wherever they are).
export function StatusStamp({ code, label }: { code: number; label: string }) {
  const [date, setDate] = useState("");
  useEffect(() => {
    if (code !== 200) setDate(localPostmark());
  }, [code]);
  return (
    <span className={s.statusGroup}>
      <span className={s.statusStamp} title={`HTTP ${code} ${label}`}>
        <span className={s.statusCode}>{code}</span>
        <span className={s.statusLabel}>{label}</span>
      </span>
      {/* the round postmark is for error and code pages; normal pages (200) just get the stamp */}
      {code !== 200 && (
      <svg className={s.statusPostmark} viewBox="0 0 140 140" aria-hidden="true" focusable="false">
        <g fill="none" stroke="currentColor" strokeWidth="2.6">
          <circle cx="70" cy="70" r="62" />
          <circle cx="70" cy="70" r="44" />
        </g>
        <text x="70" y="72" textAnchor="middle" fill="currentColor" fontFamily="Georgia, serif" fontWeight="700" fontSize="28">
          {code}
        </text>
        {date && (
          <text x="70" y="92" textAnchor="middle" fill="currentColor" fontFamily="ui-monospace, 'Courier New', monospace" fontWeight="600" fontSize="12">
            {date}
          </text>
        )}
      </svg>
      )}
    </span>
  );
}
