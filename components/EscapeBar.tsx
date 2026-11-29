"use client";

import Link from "next/link";
import { useOffice } from "./OfficeContext";
import s from "./office.module.css";

// Plain explanation, Home and address search. Server-rendered in English, so it
// works with JS off and in a fresh tab: real hrefs and a GET form, no history.back().
export function EscapeBar() {
  const { path, t, lang } = useOffice();
  return (
    <section className={`card ${s.escape}`} aria-labelledby="lost-heading" lang={lang}>
      <div className={`bar ${s.addr}`} lang="en">
        <span className={s.dots} aria-hidden="true"><i /><i /><i /></span>
        <span className={`bar-url ${s.addrUrl}`}>{path}</span>
        <span className="pill">404</span>
      </div>
      <h1 id="lost-heading" className="headline">{t.headline}</h1>
      <p className={`copy ${s.explain}`}>
        {t.explain.before}
        <span className={s.lostPath} lang="en">{path}</span>
        {t.explain.after}
      </p>
      <nav className={s.ways} aria-label="Ways out">
        <Link className={`button ${s.homeLink}`} href="/">{t.home}</Link>
        <form className={s.search} action="/lookup" method="get" role="search">
          <label htmlFor="lookup-q">{t.searchLabel}</label>
          <span className={s.searchRow}>
            <input id="lookup-q" name="q" type="search" placeholder={t.searchPlaceholder} autoComplete="off" />
            <button className="button" type="submit">{t.searchButton}</button>
          </span>
        </form>
      </nav>
    </section>
  );
}
