import type { Metadata } from "next";
import { SitePage } from "@/components/SitePage";

export const metadata: Metadata = { title: "About · Tidepool Forwarding Office" };

export default function Page() {
  return (
    <SitePage eyebrow="Who runs the counter" title="About">
      <p className="copy">Inkwell, a tiny octopus postmaster, keeps the Tidepool Forwarding Office.</p>
    </SitePage>
  );
}
