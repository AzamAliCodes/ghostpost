import type { Metadata } from "next";
import { SitePage } from "@/components/SitePage";
import s from "@/components/site.module.css";

export const metadata: Metadata = { title: "About · Ghost Post Office" };

export default function Page() {
  return (
    <SitePage title="About" current="/about">
      <p className="copy">We look after the ghosts that broken links leave behind.</p>
      <ol className={s.steps}>
        <li>You open a link that doesn&apos;t work. The server says 404.</li>
        <li>A ghost is waiting. Ask it where the page went.</li>
        <li>Send the ghost home, and you go with it.</li>
      </ol>
      <p className="copy">There&apos;s always a plain &quot;Take me home&quot; link too.</p>
    </SitePage>
  );
}
