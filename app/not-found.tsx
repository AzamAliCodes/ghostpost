import { headers } from "next/headers";
import { matchRoutes } from "@/lib/match";
import { ghostFor } from "@/lib/ghosts";
import { en } from "@/lib/i18n";
import { OfficeProvider } from "@/components/OfficeContext";
import { EscapeBar } from "@/components/EscapeBar";
import { HeroStamp } from "@/components/HeroStamp";
import { Counter } from "@/components/Counter";
import { Drawer } from "@/components/Drawer";
import { SoundToggle } from "@/components/SoundToggle";
import { GhostBurst } from "@/components/GhostBurst";
import s from "@/components/office.module.css";

// Next.js serves this with HTTP 404 for every unmatched path, shallow or
// nested. The path arrives via the x-lost-path header set in proxy.ts, so the
// explanation, stamp and the three guesses are all in the first HTML.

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
  const { guesses, confident } = matchRoutes(path);
  const date = today();
  const destinations = guesses.map((g) => ({ href: g.href, title: g.title }));
  // Each broken link gets its own ghost, and the stamp shows a different one.
  const ghost = ghostFor(path);
  const stampGhost = ghostFor(path, 3);

  return (
    <OfficeProvider path={path} best={{ href: guesses[0].href, title: guesses[0].title }} confident={confident} today={date.iso}>
      <div className={s.office}>
        <title>{en.title}</title>
        <header className={s.topbar}>
          <span className="eyebrow">{en.office}</span>
          <SoundToggle />
        </header>
        <main id="main" className={s.layout}>
          <EscapeBar stamp={<HeroStamp path={path} date={date.postmark} ghost={stampGhost} />} />
          <Counter destinations={destinations} ghost={ghost} extra={<Drawer date={date.postmark} ghostSrc={ghost.src} />} />
        </main>
        <footer className={s.credit}>
          Ghost art:{" "}
          <a href="https://www.freepik.com" rel="noopener" target="_blank">
            Freepik
          </a>{" "}
          and others (see README)
        </footer>
        <GhostBurst />
      </div>
    </OfficeProvider>
  );
}
