import Link from "next/link";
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
  ghostIndex,
  children,
}: {
  title: string;
  current?: string;
  status?: { code: number; label: string };
  /** Force a specific ghost (e.g. to match the stamp that links here). */
  ghostIndex?: number;
  children: React.ReactNode;
}) {
  const ghost = ghostIndex !== undefined ? GHOSTS[ghostIndex] : ghostFor(current ?? title, 1);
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
      </header>
      <main id="main" className={`card ${s.main}`}>
        <PageGhost ghost={ghost} />
        <div className={s.titleRow}>
          <h1 className="headline">{title}</h1>
          <StatusStamp code={status.code} label={status.label} />
        </div>
        {children}
      </main>
      <GhostBurst />
    </div>
  );
}
