import Link from "next/link";
import { ledger } from "@/lib/ledger";
import { InkwellArt } from "./InkwellArt";
import s from "./site.module.css";

// Shared frame for the real pages (the forwarding targets).
export function SitePage({
  eyebrow,
  title,
  current,
  children,
}: {
  eyebrow: string;
  title: string;
  current?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={s.page}>
      <header className={s.header}>
        <Link href="/" className={s.brand}>
          <InkwellArt className={s.brandInk} />
          <span className="eyebrow">Tidepool Forwarding Office</span>
        </Link>
        <nav aria-label="Town map" className={s.nav}>
          {ledger.map((r) => (
            <Link key={r.href} href={r.href} aria-current={current === r.href ? "page" : undefined}>
              {r.title}
            </Link>
          ))}
        </nav>
      </header>
      <main id="main" className={`card ${s.main}`}>
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="headline">{title}</h1>
        {children}
      </main>
      <footer className={s.footer}>
        <span className="tag">Every page here is a hermit crab. Some of them move.</span>
        {/* plain <a>, not <Link>: prefetching a missing page would log a 404 */}
        <a className="exit" href="/blgo/old-post">Try getting lost</a>
      </footer>
    </div>
  );
}
