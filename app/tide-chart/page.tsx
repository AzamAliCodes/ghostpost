import type { Metadata } from "next";
import { SitePage } from "@/components/SitePage";

export const metadata: Metadata = { title: "Tide Chart · Tidepool Forwarding Office" };

export default function Page() {
  return (
    <SitePage eyebrow="Opening hours" title="Tide Chart">
      <p className="copy">The office opens at low tide and closes when the water comes back.</p>
    </SitePage>
  );
}
