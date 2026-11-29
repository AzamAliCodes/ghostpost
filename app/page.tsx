import type { Metadata } from "next";
import Link from "next/link";
import { SitePage } from "@/components/SitePage";
import { Shell } from "@/components/Shell";
import { ledger } from "@/lib/ledger";
import { growShell } from "@/lib/shell";
import s from "@/components/site.module.css";

export const metadata: Metadata = { title: "Tidepool Forwarding Office" };

const TRY = ["/blgo/old-post", "/abuot", "/deep/lost/page", "/stmaps", "/index.html"];

export default function Home() {
  return (
    <SitePage eyebrow="Low tide · counter open" title="Tidepool Forwarding Office" current="/">
      <p className="copy">
        In this town every web page is a hermit crab. When a page grows or gets renamed, it moves into a bigger
        shell and leaves the old one empty on the sand. A broken link is that empty shell.
      </p>
      <p className="copy">
        Inkwell, the octopus postmaster, keeps the counter. If you ever land on an empty shell, she has a letter
        for it, and she will ask you to help deliver it. Delivering the letter is how you get home.
      </p>
      <h2>Who lives here</h2>
      <ul className={s.shells}>
        {ledger
          .filter((r) => r.href !== "/")
          .map((r) => (
            <li key={r.href}>
              <Link href={r.href} className={s.shellLink}>
                <Shell spec={growShell(r.href)} occupied />
                <strong>{r.title}</strong>
                <span>{r.blurb}</span>
              </Link>
            </li>
          ))}
      </ul>
      <h2>Go on, get lost</h2>
      <p className="copy">Every wrong address grows its own shell. Try one of these, or type anything after the slash.</p>
      <ul className={s.tryList}>
        {TRY.map((p) => (
          <li key={p}>
            <a className="button" href={p}>{p}</a>
          </li>
        ))}
      </ul>
    </SitePage>
  );
}
