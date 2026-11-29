import type { Metadata } from "next";
import { SitePage } from "@/components/SitePage";

export const metadata: Metadata = { title: "About · Ghost Post Office" };

// About, hours and contact in one short page.
export default function Page() {
  return (
    <SitePage title="About" current="/about">
      <p className="copy">We look after the ghosts that broken links leave behind, and help them get home.</p>
      <p className="copy">Open all day, every day. Ghosts don&apos;t sleep.</p>
      <p className="copy">Found a ghost we missed? Tell us. We read every note.</p>
    </SitePage>
  );
}
