import type { Metadata } from "next";
import { SitePage } from "@/components/SitePage";

export const metadata: Metadata = { title: "Contact · Tidepool Forwarding Office" };

export default function Page() {
  return (
    <SitePage eyebrow="Leave a note" title="Contact">
      <p className="copy">Leave a note at the counter. Inkwell reads every one.</p>
    </SitePage>
  );
}
