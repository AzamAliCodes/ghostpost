import Link from "next/link";
import { ledger } from "@/lib/ledger";
import { GHOSTS, ghostFor } from "@/lib/ghosts";
import s from "./site.module.css";

// Shared frame for the real pages. Each page gets its own ghost.
export function SitePage({ title, current, children }: { title: string; current?: string; children: React.ReactNode }) {
  const ghost = ghostFor(current ?? title, 1);
  return (
    <div className={s.page}>
      <header className={s.header}>
        <Link href="/" className={s.brand}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={GHOSTS[0].small} width={200} height={200} alt="" className={s.brandInk} />
          <span className="eyebrow">Ghost Post Office</span>
        </Link>
        <nav aria-label="Pages" className={s.nav}>
          {ledger.map((r) => (
            <Link key={r.href} href={r.href} aria-current={current === r.href ? "page" : undefined}>
              {r.title}
            </Link>
          ))}
        </nav>
      </header>
      <main id="main" className={`card ${s.main}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={ghost.src} width={ghost.w} height={ghost.h} alt={ghost.alt} className={s.pageGhost} />
        <h1 className="headline">{title}</h1>
        {children}
      </main>
      <footer className={s.footer}>
        {/* plain <a>, not <Link>: prefetching a missing page would log a 404 */}
        <a className="exit" href="/blgo/old-post">Try a broken link</a>
        <span className="tag">Ghost art: <a href="https://www.freepik.com" rel="noopener" target="_blank">Freepik</a> and others (see README)</span>
      </footer>
    </div>
  );
}
