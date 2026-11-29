import { notFound } from "next/navigation";
import { en } from "@/lib/i18n";
import { GHOSTS } from "@/lib/ghosts";
import { HTTP_CODES } from "@/lib/httpCodes";
import { CODE_DETAILS, CODE_DETAILS_HI } from "@/lib/codeDetails";
import { CODES_HI } from "@/lib/codesHi";
import { STATUSES, hasPage } from "@/lib/statuses";
import { postmarkDate } from "@/lib/dates";
import { ledger } from "@/lib/ledger";
import { OfficeProvider } from "@/components/OfficeContext";
import { EscapeBar } from "@/components/EscapeBar";
import { HeroStamp } from "@/components/HeroStamp";
import { Counter } from "@/components/Counter";
import { SaveStamp } from "@/components/SaveStamp";
import { SoundToggle } from "@/components/SoundToggle";
import { LangSwitch } from "@/components/LangSwitch";
import { CodeIntro } from "@/components/CodeIntro";
import { GhostBurst } from "@/components/GhostBurst";
import s from "@/components/office.module.css";

// The page behind /200, /418, /503 and every other status code. Every one is
// built ahead of time (plain HTML, no work per request). app/s/[code] sends it
// with the real status code; proxy.ts never lets anyone open /code/... directly.
// It looks like the 404 office: a stamp with the code, the code's ghost, and
// the boxes to send it home.
export const dynamic = "force-static";
export const dynamicParams = false;
export function generateStaticParams() {
  return Object.keys(HTTP_CODES)
    .map(Number)
    .filter((c) => hasPage(c) && c !== 404)
    .map((c) => ({ code: String(c) }));
}

export default async function CodePage({ params }: { params: Promise<{ code: string }> }) {
  const { code: raw } = await params;
  const code = Number(raw);
  if (!hasPage(code) || code === 404) notFound();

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
      <CodeIntro code={code} label={label} />
      {/* the Boo blast comes once the stamp intro has floated away */}
      <GhostBurst always />
    </OfficeProvider>
  );
}
