import type { Metadata } from "next";
import { SitePage } from "@/components/SitePage";
import { GHOSTS } from "@/lib/ghosts";
import s from "@/components/site.module.css";

export const metadata: Metadata = { title: "Stamps · Ghost Post Office" };

// Ghosts found at links people often mistype. Each stamp is a real broken link.
const FOUND = ["/blgo", "/abuot", "/contcat", "/old-site", "/home.html", "/2019/hello", "/stmaps", "/letter"];

export default function Page() {
  return (
    <SitePage title="Stamps" current="/stamps">
      <p className="copy">Every ghost we find gets a stamp. Click one to meet it.</p>
      <ul className={s.stamps}>
        {FOUND.map((p, i) => {
          const g = GHOSTS[i % GHOSTS.length];
          return (
            <li key={p}>
              <a className={s.stamp} href={p}>
                <span className={s.stampDenom} aria-hidden="true">404</span>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={g.small} width={200} height={200} alt="" />
                <span className={s.stampPath}>{p}</span>
              </a>
            </li>
          );
        })}
      </ul>
    </SitePage>
  );
}
