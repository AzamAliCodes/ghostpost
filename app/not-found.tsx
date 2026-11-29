import { headers } from "next/headers";
import { matchRoutes } from "@/lib/match";
import { growShell } from "@/lib/shell";
import { en } from "@/lib/i18n";
import { EscapeBar } from "@/components/EscapeBar";
import { Envelope } from "@/components/Envelope";
import { HeroStamp } from "@/components/HeroStamp";
import { Pool, type PoolShell } from "@/components/Pool";
import s from "@/components/office.module.css";

// Next.js serves this with HTTP 404 for every unmatched path, shallow or
// nested. The path arrives via the x-lost-path header set in proxy.ts, so
// the envelope, stamp and guesses are all in the first HTML, no JS needed.

function readPath(raw: string | null) {
  try {
    return decodeURIComponent(raw ?? "").slice(0, 80);
  } catch {
    return (raw ?? "").slice(0, 80);
  }
}

// Date is set here, on the server only, so client and server HTML match.
function postmarkDate() {
  return new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "Asia/Kolkata" })
    .format(new Date())
    .toUpperCase()
    .replace("SEPT", "SEP");
}

export default async function NotFound() {
  const path = readPath((await headers()).get("x-lost-path")) || "/";
  const { guesses, home } = matchRoutes(path);
  const shell = growShell(path);

  const shells: PoolShell[] = guesses.map((g) => ({ href: g.href, title: g.title, blurb: g.blurb, spec: growShell(g.href) }));
  if (home) shells.push({ href: home.href, title: en.homeShell, blurb: home.blurb, spec: growShell(home.href), home: true });

  return (
    <div className={s.office}>
      <title>{en.title}</title>
      <header className={s.topbar}>
        <span className="eyebrow">{en.office}</span>
      </header>
      <main id="main" className={s.layout}>
        <div className={s.left}>
          <EscapeBar path={path} />
          <HeroStamp path={path} shell={shell} date={postmarkDate()} />
        </div>
        <section className={`${s.right} ${s.counter}`} aria-label="The counter">
          <Pool shells={shells} letter={<Envelope path={path} />} />
        </section>
      </main>
    </div>
  );
}
