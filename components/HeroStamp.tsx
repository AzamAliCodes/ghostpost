import { en } from "@/lib/i18n";
import { shorten } from "@/lib/address";
import { fnv1a } from "@/lib/hash";
import type { Ghost } from "@/lib/ghosts";
import s from "./office.module.css";

// A scalloped 404 stamp pinned to the escape card, with a round postmark that
// prints the visitor's broken path and today's date. Rendered on the server,
// so the date is set once (no hydration drift). Its tilt comes from the path.
export function HeroStamp({ path, date, ghost }: { path: string; date: string; ghost: Ghost }) {
  const ring = en.postmark(shorten(path, 20), date);
  const tilt = ((fnv1a(path) % 11) - 5) * 1.4 + 6;
  return (
    <figure className={`${s.cardStamp} obj`} lang="en" style={{ ["--stamp-tilt" as string]: `${tilt.toFixed(1)}deg` }}>
      <div className={s.stampEdge}>
        <div className={s.stampFrame}>
          <span className={s.denomination} aria-hidden="true">404</span>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={ghost.small} width={200} height={200} alt="" className={s.stampGhost} data-stamp-ghost />
        </div>
      </div>
      <Postmark ring={ring} date={date} />
      <figcaption className={s.srOnly}>
        {en.heroStamp}. Postmarked {ring}
      </figcaption>
    </figure>
  );
}

function Postmark({ ring, date }: { ring: string; date: string }) {
  const [day, mon, year] = date.split(" ");
  const font = { fontFamily: "var(--font-mono), 'IBM Plex Mono', monospace" };
  return (
    <svg className={s.postmark} viewBox="0 0 140 140" aria-hidden="true">
      <defs>
        <path id="postmark-ring" d="M70 70m-51 0a51 51 0 1 1 102 0a51 51 0 1 1 -102 0" />
      </defs>
      <g fill="none" stroke="currentColor" strokeWidth="2.2">
        <circle cx="70" cy="70" r="62" />
        <circle cx="70" cy="70" r="40" />
      </g>
      <text fill="currentColor" style={font} fontWeight="600" fontSize="9.5" letterSpacing="0.5">
        <textPath href="#postmark-ring" startOffset="50%" textAnchor="middle">{ring}</textPath>
      </text>
      <g fill="currentColor" style={font} fontWeight="600" textAnchor="middle">
        <text x="70" y="66" fontSize="13">{day} {mon}</text>
        <text x="70" y="84" fontSize="13">{year}</text>
      </g>
    </svg>
  );
}
