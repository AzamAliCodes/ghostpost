import type { Metadata } from "next";
import { SitePage } from "@/components/SitePage";
import { InkwellArt } from "@/components/InkwellArt";
import s from "@/components/site.module.css";

export const metadata: Metadata = { title: "About · Tidepool Forwarding Office" };

export default function Page() {
  return (
    <SitePage eyebrow="Who runs the counter" title="About" current="/about">
      <div className={s.about}>
        <InkwellArt className={s.aboutInk} />
        <div>
          <p className="copy">
            Inkwell is a tiny octopus postmaster with strawberry-coloured ink. She has run the Tidepool Forwarding
            Office for as long as there have been broken links, which is to say, for a very long time.
          </p>
          <p className="copy">She never blames anyone for getting lost. She remembers everyone who does.</p>
        </div>
      </div>
      <h2>How the office works</h2>
      <ol className={s.steps}>
        <li>You arrive at an address where nothing lives. The server answers with a real 404.</li>
        <li>Your address is pencilled on an envelope, and a shell is grown from it. Same address, same shell.</li>
        <li>Hold the shell to your ear. It whispers where the page most likely moved.</li>
        <li>Deliver the letter to one of the occupied shells, and you are home.</li>
      </ol>
      <p className="copy">Plain ways out are always on the counter too: a Take me home link and an address lookup.</p>
    </SitePage>
  );
}
