import { headers } from "next/headers";
import { matchRoutes } from "@/lib/match";
import { growShell } from "@/lib/shell";
import { en } from "@/lib/i18n";
import { OfficeProvider } from "@/components/OfficeContext";
import { EscapeBar } from "@/components/EscapeBar";
import { Envelope } from "@/components/Envelope";
import { HeroStamp } from "@/components/HeroStamp";
import { Listen } from "@/components/Listen";
import { Inkwell } from "@/components/Inkwell";
import { Pool, type PoolShell } from "@/components/Pool";
import { Drawer } from "@/components/Drawer";
import { SoundToggle } from "@/components/SoundToggle";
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

// Dates are set here, on the server only, so client and server HTML match.
function today() {
  const now = new Date();
  const postmark = new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "Asia/Kolkata" })
    .format(now)
    .toUpperCase()
    .replace("SEPT", "SEP");
  return { postmark, iso: new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(now) };
}

export default async function NotFound() {
  const path = readPath((await headers()).get("x-lost-path")) || "/";
  const { guesses, home, confident } = matchRoutes(path);
  const shell = growShell(path);
  const date = today();

  const shells: PoolShell[] = guesses.map((g) => ({ href: g.href, title: g.title, blurb: g.blurb, spec: growShell(g.href) }));
  if (home) shells.push({ href: home.href, title: home.title, blurb: home.blurb, spec: growShell(home.href), home: true });

  return (
    <OfficeProvider path={path} best={{ href: guesses[0].href, title: guesses[0].title }} confident={confident} today={date.iso}>
      <div className={s.office}>
        <title>{en.title}</title>
        <header className={s.topbar}>
          <span className="eyebrow">{en.office}</span>
          <SoundToggle />
        </header>
        <main id="main" className={s.layout}>
          <div className={s.left}>
            <EscapeBar />
            <Listen>
              <HeroStamp path={path} shell={shell} date={date.postmark} />
            </Listen>
          </div>
          <section className={`${s.right} ${s.counter}`} aria-label="The counter">
            <Inkwell />
            <Pool shells={shells} letter={<Envelope path={path} />} />
            <Drawer shellName={shell.name} date={date.postmark} />
          </section>
        </main>
      </div>
    </OfficeProvider>
  );
}
