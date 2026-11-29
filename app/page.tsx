import type { Metadata } from "next";
import Link from "next/link";
import { SitePage } from "@/components/SitePage";
import { ledger } from "@/lib/ledger";
import s from "@/components/site.module.css";

export const metadata: Metadata = { title: "Ghost Post Office" };

const TRY = ["/blgo/old-post", "/abuot", "/deep/lost/page"];

export default function Home() {
  return (
    <SitePage title="Ghost Post Office" current="/">
      <p className="copy">When a page moves, it sometimes leaves a ghost behind. If you find one, help it get home.</p>
      <ul className={s.links}>
        {ledger
          .filter((r) => r.href !== "/")
          .map((r) => (
            <li key={r.href}>
              <Link href={r.href}>{r.title}</Link> <span>{r.blurb}</span>
            </li>
          ))}
      </ul>
      <p className="copy">Want to meet a ghost? Try a broken link:</p>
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
