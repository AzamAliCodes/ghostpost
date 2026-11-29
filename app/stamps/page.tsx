import type { Metadata } from "next";
import { SitePage } from "@/components/SitePage";

export const metadata: Metadata = { title: "Stamps · Tidepool Forwarding Office" };

export default function Page() {
  return (
    <SitePage eyebrow="The collection" title="Stamps">
      <p className="copy">Every stamp the office has ever pressed, kept in one drawer.</p>
    </SitePage>
  );
}
