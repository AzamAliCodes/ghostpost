import { shorten } from "@/lib/address";
import { fnv1a } from "@/lib/hash";
import type { Ghost } from "@/lib/ghosts";
import { Postmark } from "./Postmark";
import s from "./office.module.css";

// A scalloped 404 stamp pinned to the escape card, with a round postmark that
// prints the visitor's broken path and their own date. Its tilt comes from the path.
export function HeroStamp({ path, date, ghost, code = 404 }: { path: string; date: string; ghost: Ghost; code?: number }) {
  const tilt = ((fnv1a(path) % 11) - 5) * 1.4 + 6;
  return (
    <figure className={`${s.cardStamp} obj`} lang="en" style={{ ["--stamp-tilt" as string]: `${tilt.toFixed(1)}deg` }}>
      <div className={s.stampEdge}>
        <div className={s.stampFrame}>
          <span className={s.denomination} aria-hidden="true">{code}</span>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={ghost.small} width={200} height={200} alt="" className={s.stampGhost} data-stamp-ghost />
        </div>
      </div>
      <Postmark path={shorten(path, 20)} serverDate={date} code={code} />
    </figure>
  );
}
