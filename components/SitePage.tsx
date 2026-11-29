import Link from "next/link";
import { ledger } from "@/lib/ledger";
import { GHOSTS, ghostFor } from "@/lib/ghosts";
import { GhostBurst } from "./GhostBurst";
import { PageSound } from "./PageSound";
import { PageGhost } from "./PageGhost";
import { StatusStamp } from "./StatusStamp";
import s from "./site.module.css";

// Shared frame for the real pages: each page gets its own ghost, the Boo blast,
// sound in the corner, and a stamp with its real status code (200 OK).
export function SitePage({
  title,
  current,
  status = { code: 200, label: "OK" },
  children,
}: {
  title: string;
  current?: string;
  status?: { code: number; label: string };
  children: React.ReactNode;
}) {
  const ghost = ghostFor(current ?? title, 1);
  return (
    <div className={s.page}>
      <header className={s.header}>
        <div className={s.topRow}>
          <Link href="/" className={s.brand}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={GHOSTS[0].small} width={200} height={200} alt="" className={s.brandInk} />
            <span className="eyebrow">Ghost Post Office</span>
          </Link>
          <PageSound />
        </div>
        <nav aria-label="Pages" className={s.nav}>
          {ledger.map((r) => (
            <Link key={r.href} href={r.href} aria-current={current === r.href ? "page" : undefined}>
              {r.title}
            </Link>
          ))}
        </nav>
      </header>
      <main id="main" className={`card ${s.main}`}>
        <PageGhost ghost={ghost} />
        <div className={s.titleRow}>
          <h1 className="headline">{title}</h1>
          <StatusStamp code={status.code} label={status.label} />
        </div>
        {children}
      </main>
      <footer className={s.footer}>
        {/* plain <a>, not <Link>: prefetching a missing page would log a 404 */}
        <a className="exit" href="/blgo/old-post">Try a broken link</a>
      </footer>
      <GhostBurst />
    </div>
  );
}
