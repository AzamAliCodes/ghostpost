import Link from "next/link";
import { ledger } from "@/lib/ledger";

// Shared frame for the real pages (the forwarding targets).
export function SitePage({ eyebrow, title, children }: { eyebrow: string; title: string; children: React.ReactNode }) {
  return (
    <div className="page">
      <header>
        <nav aria-label="Town map" className="site-nav">
          {ledger.map((r) => (
            <Link key={r.href} href={r.href}>{r.title}</Link>
          ))}
        </nav>
      </header>
      <main id="main" className="card">
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="headline">{title}</h1>
        {children}
      </main>
    </div>
  );
}
