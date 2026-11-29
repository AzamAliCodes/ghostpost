import type { Metadata } from "next";
import { SitePage } from "@/components/SitePage";

export const metadata: Metadata = { title: "Letters · Tidepool Forwarding Office" };

export default function Page() {
  return (
    <SitePage eyebrow="Counter notes" title="Letters">
      <p className="copy">Notes written at the counter, between deliveries.</p>
    </SitePage>
  );
}
