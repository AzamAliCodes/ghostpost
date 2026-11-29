import type { Metadata } from "next";
import { SitePage } from "@/components/SitePage";

export const metadata: Metadata = { title: "Contact · Ghost Post Office" };

export default function Page() {
  return (
    <SitePage title="Contact" current="/contact">
      <p className="copy">Found a ghost we missed? Tell us. We read every note.</p>
      <p className="copy">Or open any broken link on this site. A ghost will be waiting.</p>
    </SitePage>
  );
}
