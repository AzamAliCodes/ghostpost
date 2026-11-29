import type { Metadata } from "next";
import { SitePage } from "@/components/SitePage";
import { WallSounds } from "@/components/WallSounds";
import { GHOSTS } from "@/lib/ghosts";
import { STATUSES } from "@/lib/statuses";
import s from "@/components/site.module.css";

export const metadata: Metadata = { title: "Ghost Post Office" };
// Nothing on Home depends on the request: build it once, serve it from the CDN.
export const dynamic = "force-static";

// The whole site is this one page (plus the 404 and the code pages). Home is the stamp wall: one stamp per HTTP status code. Turn a stamp over
// (hover or focus) to read its ghost's note; click it to see that code for real.
export default function Home() {
  return (
    <SitePage title="Ghost Post Office" current="/">
      <p className="copy">Every web page answers with a number. Here&apos;s a stamp for each one. Turn one over to read its note, click it to see it for real.</p>
      <ul className={s.wall} id="stamps">
        {STATUSES.map((st) => {
          const g = GHOSTS[st.ghost];
          return (
            <li key={st.code}>
              {/* plain <a>: these are full page loads with real status codes */}
              <a className={s.flip} href={st.path} aria-label={`${st.code} ${st.label}. ${st.note}`}>
                <span className={s.flipInner}>
                  <span className={`${s.face} ${s.front}`}>
                    <span className={s.stampDenom}>{st.code}</span>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={g.small} width={200} height={200} alt="" />
                    <span className={s.stampLabel}>{st.label}</span>
                  </span>
                  <span className={`${s.face} ${s.back}`} aria-hidden="true">
                    <span className={s.noteText}>&ldquo;{st.note}&rdquo;</span>
                    <span className={s.stampPath}>{st.path}</span>
                  </span>
                </span>
              </a>
            </li>
          );
        })}
      </ul>
      <WallSounds wallId="stamps" />
      <section id="about" className={s.about}>
        <h2>About</h2>
        <p className="copy">We look after the ghosts that broken links leave behind, and help them get home. Open all day, every day. Found a ghost we missed? Tell us.</p>
        <p className="copy">
          {/* plain <a>: a missing page is a full load with a real 404 */}
          Want to meet one? <a href="/404">Try a broken link</a>.
        </p>
      </section>
    </SitePage>
  );
}
