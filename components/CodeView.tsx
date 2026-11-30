import { en } from "@/lib/i18n";
import { GHOSTS } from "@/lib/ghosts";
import { HTTP_CODES } from "@/lib/httpCodes";
import { CODE_DETAILS, CODE_DETAILS_HI } from "@/lib/codeDetails";
import { CODES_HI } from "@/lib/codesHi";
import { STATUSES } from "@/lib/statuses";
import { postmarkDate } from "@/lib/dates";
import { ledger } from "@/lib/ledger";
import { OfficeProvider } from "./OfficeContext";
import { EscapeBar } from "./EscapeBar";
import { HeroStamp } from "./HeroStamp";
import { Counter } from "./Counter";
import { SaveStamp } from "./SaveStamp";
import { SoundToggle } from "./SoundToggle";
import { LangSwitch } from "./LangSwitch";
import { CodeIntro } from "./CodeIntro";
import { GhostBurst } from "./GhostBurst";
import s from "./office.module.css";

// The whole page for one status code: the stamp intro, the office with the
// code's stamp, its ghost (which explains the code out loud), the boxes to send
// it home, and the Boo. Used by app/code/[code] for every status code.
export function CodeView({ code }: { code: number }) {
  const known = STATUSES.find((x) => x.code === code);
  const [name, line] = HTTP_CODES[code];
  const label = known?.label ?? name;
  const title = known?.title ?? `${name}.`;
  const note = known?.note ?? line;
  const ghost = GHOSTS[known ? known.ghost : code % GHOSTS.length];
  const path = "/" + code;
  const date = postmarkDate(new Date(), "Asia/Kolkata");
  const destinations = ledger.map((r) => ({ href: r.href, title: r.title }));
  const explain = `This page answered with a ${code}: ${name}. ${known?.text ?? line}`;
  const [titleHi, noteHi] = CODES_HI[code] ?? [title, note];
  const explainHi = `इस पेज ने ${code} जवाब दिया: ${titleHi}`;

  return (
    <OfficeProvider path={path} best={{ href: "/", title: "Home" }} confident>
      {/* first in the page, so it paints before anything else, even on a slow connection */}
      <CodeIntro code={code} label={label} serverDate={date} />
      <div className={s.office}>
        <title>{`${code} ${label} · Ghost Post Office`}</title>
        <meta name="robots" content="noindex" />
        <header className={s.topbar}>
          <span className="eyebrow">{en.office}</span>
          <span className={s.corner}>
            <LangSwitch />
            <SoundToggle />
          </span>
        </header>
        <main id="main" className={s.layout}>
          <EscapeBar headline={title} explain={explain} headlineHi={titleHi} explainHi={explainHi} stamp={<HeroStamp path={path} date={date} ghost={ghost} code={code} />} />
          <Counter destinations={destinations} ghost={ghost} greeting={note} greetingHi={noteHi} details={CODE_DETAILS[code] ?? `${code} ${name}: ${line}`} detailsHi={CODE_DETAILS_HI[code]} code={code} extra={<SaveStamp ghostSrc={ghost.src} code={code} headline={title} />} />
        </main>
      </div>
      {/* the Boo blast comes once the stamp intro has floated away */}
      <GhostBurst always />
    </OfficeProvider>
  );
}
