import type { Metadata } from "next";
import { SitePage } from "@/components/SitePage";

export const metadata: Metadata = { title: "Tidepool Forwarding Office" };

export default function Home() {
  return (
    <SitePage eyebrow="Low tide · open" title="Tidepool Forwarding Office">
      <p className="copy">In this town every web page is a hermit crab. When a page moves, it leaves an empty shell behind.</p>
    </SitePage>
  );
}
