import type { ShellSpec } from "@/lib/shell";
import { en } from "@/lib/i18n";
import { shorten } from "@/lib/address";
import { Shell } from "./Shell";
import s from "./office.module.css";

// The hero: a scalloped 404 postage stamp showing the visitor's own shell,
// with a round postmark that prints their broken path and today's date.
// Server-rendered, so the date is set once on the server (no hydration drift).
export function HeroStamp({ path, shell, date, children }: { path: string; shell: ShellSpec; date: string; children?: React.ReactNode }) {
  const ring = en.postmark(shorten(path, 22), date);
  return (
    <figure className={s.hero} style={{ margin: 0 }}>
      <div className={s.stampWrap}>
        <div className={s.stampEdge}>
          <div className={s.stampFrame}>
            <div className={s.stampTop}>
              <span className={s.denomination} aria-hidden="true">404</span>
            </div>
            <Shell spec={shell} className={s.stampShell} title={`${shell.name}, the empty home of ${path}`} />
            <span className={s.stampName} aria-hidden="true">{shell.name}</span>
            <span className={`tag ${s.stampFoot}`}>{en.heroStamp}</span>
          </div>
        </div>
        <Postmark ring={ring} date={date} />
      </div>
      <figcaption className={s.srOnly}>Postmarked {ring}</figcaption>
      {children}
    </figure>
  );
}

function Postmark({ ring, date }: { ring: string; date: string }) {
  const [day, mon, year] = date.split(" ");
  return (
    <svg className={s.postmark} viewBox="0 0 140 140" aria-hidden="true">
      <defs>
        <path id="postmark-ring" d="M70 70m-50 0a50 50 0 1 1 100 0a50 50 0 1 1 -100 0" />
      </defs>
      <g fill="none" stroke="#542430" strokeWidth="2.2">
        <circle cx="70" cy="70" r="62" />
        <circle cx="70" cy="70" r="40" />
      </g>
      <text fill="#542430" fontFamily="var(--font-mono), monospace" fontWeight="600" fontSize="9.5" letterSpacing="0.6">
        <textPath href="#postmark-ring" startOffset="50%" textAnchor="middle">{ring}</textPath>
      </text>
      <g fill="#542430" fontFamily="var(--font-mono), monospace" fontWeight="600" textAnchor="middle">
        <text x="70" y="62" fontSize="13">{day} {mon}</text>
        <text x="70" y="80" fontSize="13">{year}</text>
      </g>
    </svg>
  );
}
