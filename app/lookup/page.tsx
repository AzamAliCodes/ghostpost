import type { Metadata } from "next";
import Link from "next/link";
import { SitePage } from "@/components/SitePage";
import { rankRoutes } from "@/lib/match";
import { ledger } from "@/lib/ledger";
import s from "@/components/site.module.css";

export const metadata: Metadata = { title: "Look up an address · Tidepool Forwarding Office" };

// The address search from the 404's escape bar. A plain GET form, so it
// works with JavaScript off.
export default async function Lookup({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  const raw = (await searchParams).q;
  const q = (Array.isArray(raw) ? raw[0] : raw ?? "").slice(0, 80).trim();
  const found = q ? rankRoutes(q).filter((r) => r.score >= 0.45) : ledger;
  const list = found.length ? found : ledger;

  return (
    <SitePage eyebrow="Address book" title="Look up an address">
      <form action="/lookup" method="get" role="search" className={s.lookupForm}>
        <label htmlFor="q" className="tag">Look up an address</label>
        <span className={s.lookupRow}>
          <input id="q" name="q" type="search" defaultValue={q} placeholder="letters, stamps, about…" />
          <button className="button" type="submit">Look up</button>
        </span>
      </form>
      {q && !found.length && <p className="note">Nobody by that name lives here. Here is every address in town.</p>}
      {q && found.length > 0 && <p className="note">Closest addresses to “{q}”, best first.</p>}
      <ul className={s.letters}>
        {list.map((r) => (
          <li key={r.href} className={s.letter}>
            <Link className="exit" href={r.href}>{r.title}</Link> <span className="copy">· {r.blurb}</span>
          </li>
        ))}
      </ul>
    </SitePage>
  );
}
