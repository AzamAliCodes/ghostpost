import type { Metadata } from "next";
import { SitePage } from "@/components/SitePage";
import { Shell } from "@/components/Shell";
import { growShell } from "@/lib/shell";
import s from "@/components/site.module.css";

export const metadata: Metadata = { title: "Stamps · Tidepool Forwarding Office" };

// Shells left behind at addresses people often mistype. Each stamp links to
// that empty shell, so you can visit it (it is a real 404).
const LEFT_BEHIND = ["/blgo", "/abuot", "/contcat", "/old-site", "/home.html", "/2019/hello-world", "/wp-admin", "/stmaps", "/tide", "/letter"];

export default function Page() {
  return (
    <SitePage eyebrow="The collection" title="Stamps" current="/stamps">
      <p className="copy">
        Every empty shell gets a stamp. The shell is grown from the address itself, so the same wrong turn always
        grows the same shell, and a different typo grows a different one. Here are a few from the drawer.
      </p>
      <ul className={s.stamps}>
        {LEFT_BEHIND.map((p) => {
          const spec = growShell(p);
          return (
            <li key={p}>
              <a className={s.stamp} href={p}>
                <span className={s.stampDenom} aria-hidden="true">404</span>
                <Shell spec={spec} />
                <span className={s.stampPath}>{p}</span>
                <span className={s.stampName}>{spec.name}</span>
              </a>
            </li>
          );
        })}
      </ul>
    </SitePage>
  );
}
