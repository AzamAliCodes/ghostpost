"use client";

import Link from "next/link";
import { useOffice } from "./OfficeContext";
import s from "./office.module.css";

// Plain explanation and a Home link. Server-rendered in English, so it
// works with JS off and in a fresh tab: a real href, no history.back().
export function EscapeBar({
  stamp,
  headline: headlineEn,
  explain: explainEn,
  headlineHi,
  explainHi,
}: {
  stamp?: React.ReactNode;
  headline?: string;
  explain?: string;
  headlineHi?: string;
  explainHi?: string;
}) {
  const { path, t, lang } = useOffice();
  const hi = lang === "hi";
  const headline = (hi && headlineHi) || headlineEn;
  const explain = (hi && explainHi) || explainEn;
  // A pencil squiggle under the last word of the headline.
  const words = (headline ?? t.headline).split(" ");
  const last = words.pop();
  return (
    <section className={`card ${s.escape}`} aria-labelledby="lost-heading" lang={lang}>
      {stamp}
      <h1 id="lost-heading" className="headline">
        {words.join(" ")}{" "}
        <span className={s.squiggle}>
          {last}
          <svg viewBox="0 0 120 12" preserveAspectRatio="none" aria-hidden="true" focusable="false">
            <path d="M2 8 C 18 2, 30 11, 46 6 S 76 2, 92 7 S 112 9, 118 4" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
          </svg>
        </span>
      </h1>
      {explain ? (
        <p className={`copy ${s.explain}`} lang={hi && explainHi ? "hi" : "en"}>{explain}</p>
      ) : (
        <p className={`copy ${s.explain}`}>
          {t.explain.before}
          <span className={s.lostPath} lang="en">{path}</span>
          {t.explain.after}
        </p>
      )}
      <nav className={s.ways} aria-label="Ways out">
        <Link className={`button ${s.homeLink}`} href="/">{t.home}</Link>
      </nav>
    </section>
  );
}
