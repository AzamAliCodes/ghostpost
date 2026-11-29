import type { Metadata } from "next";
import Link from "next/link";
import { SitePage } from "@/components/SitePage";
import { rankRoutes } from "@/lib/match";
import { ledger } from "@/lib/ledger";
import s from "@/components/site.module.css";

export const metadata: Metadata = { title: "Find a page · Ghost Post Office" };

// The search from the 404 page. A plain GET form, so it works with JavaScript off.
export default async function Lookup({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  const raw = (await searchParams).q;
  const q = (Array.isArray(raw) ? raw[0] : raw ?? "").slice(0, 80).trim();
  const found = q ? rankRoutes(q).filter((r) => r.score >= 0.45) : ledger;
  const list = found.length ? found : ledger;

  return (
    <SitePage title="Find a page">
      <form action="/lookup" method="get" role="search" className={s.lookupForm}>
        <label htmlFor="q" className={s.srOnly}>Find a page</label>
        <span className={s.lookupRow}>
          <input id="q" name="q" type="search" defaultValue={q} placeholder="letters, stamps, about…" />
          <button className="button" type="submit">Search</button>
        </span>
      </form>
      {q && !found.length && <p className="copy">No page called that. Here are all of them.</p>}
      {q && found.length > 0 && <p className="copy">Closest to “{q}”:</p>}
      <ul className={s.links}>
        {list.map((r) => (
          <li key={r.href}>
            <Link href={r.href}>{r.title}</Link> <span>{r.blurb}</span>
          </li>
        ))}
      </ul>
    </SitePage>
  );
}
