import Link from "next/link";
import { en } from "@/lib/i18n";
import s from "./office.module.css";

// Plain explanation, Home and address search. Works with JS off and in a
// fresh tab: real hrefs and a GET form, no history.back().
export function EscapeBar({ path }: { path: string }) {
  const t = en.explain(path);
  return (
    <section className={`card ${s.escape}`} aria-labelledby="lost-heading">
      <div className={`bar ${s.addr}`}>
        <span className={s.dots} aria-hidden="true"><i /><i /><i /></span>
        <span className={`bar-url ${s.addrUrl}`}>{path}</span>
        <span className="pill">404</span>
      </div>
      <h1 id="lost-heading" className="headline">{en.headline}</h1>
      <p className={`copy ${s.explain}`}>
        {t.before}
        <span className={s.lostPath}>{t.path}</span>
        {t.after}
      </p>
      <nav className={s.ways} aria-label="Ways out">
        <Link className={`button ${s.homeLink}`} href="/">{en.home}</Link>
        <form className={s.search} action="/lookup" method="get" role="search">
          <label htmlFor="lookup-q">{en.searchLabel}</label>
          <span className={s.searchRow}>
            <input id="lookup-q" name="q" type="search" placeholder={en.searchPlaceholder} autoComplete="off" />
            <button className="button" type="submit">{en.searchButton}</button>
          </span>
        </form>
      </nav>
    </section>
  );
}
