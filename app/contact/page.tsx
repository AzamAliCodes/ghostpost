import type { Metadata } from "next";
import { SitePage } from "@/components/SitePage";
import s from "@/components/site.module.css";

export const metadata: Metadata = { title: "Contact · Tidepool Forwarding Office" };

export default function Page() {
  return (
    <SitePage eyebrow="Leave a note" title="Contact" current="/contact">
      <p className="copy">Inkwell reads every note left at the counter, usually at low tide.</p>
      <address className={s.postcard}>
        <span>Inkwell, Postmaster</span>
        <span>The Counter, Rock Pool 4</span>
        <span>Tidepool Forwarding Office</span>
        <span>Low Tide Lane</span>
      </address>
      <p className="copy" style={{ marginTop: "1rem" }}>
        Lost something? Every wrong address on this site leads to the counter, where a letter is already waiting.
      </p>
    </SitePage>
  );
}
