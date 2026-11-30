import { CODE_DETAILS, CODE_DETAILS_HI } from "@/lib/codeDetails";
import { headers } from "next/headers";
import { matchRoutes } from "@/lib/match";
import { ghostForPath } from "@/lib/ghosts";
import { en } from "@/lib/i18n";
import { postmarkDate } from "@/lib/dates";
import { OfficeProvider } from "@/components/OfficeContext";
import { EscapeBar } from "@/components/EscapeBar";
import { HeroStamp } from "@/components/HeroStamp";
import { Counter } from "@/components/Counter";
import { SaveStamp } from "@/components/SaveStamp";
import { LangSwitch } from "@/components/LangSwitch";
import { SoundToggle } from "@/components/SoundToggle";
import { GhostBurst } from "@/components/GhostBurst";
import { CodeIntro } from "@/components/CodeIntro";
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

// The server date (India time) is the fallback; the postmark switches to the
// visitor's own date in the browser.
function today() {
  const now = new Date();
  const postmark = postmarkDate(now, "Asia/Kolkata");
  return { postmark, iso: new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(now) };
}

export default async function NotFound() {
  const path = readPath((await headers()).get("x-lost-path")) || "/";
  const { guesses, confident } = matchRoutes(path);
  const date = today();
  const destinations = guesses.map((g) => ({ href: g.href, title: g.title }));
  // The lantern ghost (the /home.html stamp) by default; the eight stamp
  // addresses show their own ghost, matching the Stamps page.
  const ghost = ghostForPath(path);

  return (
    <OfficeProvider path={path} best={{ href: guesses[0].href, title: guesses[0].title }} confident={confident} today={date.iso}>
      {/* the 404 stamp + postmark first (like every status-code page), then the page */}
      <CodeIntro code={404} label="Not found" path={path} serverDate={date.postmark} />
      <div className={s.office}>
        <title>{en.title}</title>
        <header className={s.topbar}>
          <span className="eyebrow">{en.office}</span>
          <span className={s.corner}>
            <LangSwitch />
            <SoundToggle />
          </span>
        </header>
        <main id="main" className={s.layout}>
          <EscapeBar stamp={<HeroStamp path={path} date={date.postmark} ghost={ghost} />} />
          <Counter destinations={destinations} ghost={ghost} details={CODE_DETAILS[404]} detailsHi={CODE_DETAILS_HI[404]} code={404} extra={<SaveStamp ghostSrc={ghost.src} />} />
        </main>
        <GhostBurst always />
      </div>
    </OfficeProvider>
  );
}
