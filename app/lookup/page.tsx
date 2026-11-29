import type { Metadata } from "next";
import Link from "next/link";
import { SitePage } from "@/components/SitePage";
import { rankRoutes } from "@/lib/match";
import { ledger } from "@/lib/ledger";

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
      <form action="/lookup" method="get" role="search" style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap", marginBottom: "1rem" }}>
        <label htmlFor="q" className="tag" style={{ flexBasis: "100%" }}>Look up an address</label>
        <input id="q" name="q" type="search" defaultValue={q} placeholder="letters, stamps, about…"
          style={{ flex: 1, minWidth: 0, minHeight: 44, font: "400 0.9rem/1.2 var(--font-mono)", color: "var(--ink)", background: "var(--bar-bg)", border: "0.8px solid var(--ink)", borderRadius: 4, padding: "0.4rem 0.6rem" }} />
        <button className="button" type="submit">Look up</button>
      </form>
      {q && !found.length && <p className="note">Nobody by that name lives here. These are every address in town.</p>}
      <ul className="copy" style={{ paddingLeft: "1.1rem" }}>
        {list.map((r) => (
          <li key={r.href} style={{ margin: "0.4rem 0" }}>
            <Link className="exit" href={r.href}>{r.title}</Link> <span>{r.blurb}</span>
          </li>
        ))}
      </ul>
    </SitePage>
  );
}
