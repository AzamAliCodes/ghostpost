import type { Metadata } from "next";
import { SitePage } from "@/components/SitePage";

export const metadata: Metadata = { title: "Hours · Ghost Post Office" };

export default function Page() {
  return (
    <SitePage title="Hours" current="/hours">
      <p className="copy">Open every day, all day. Ghosts don&apos;t sleep.</p>
    </SitePage>
  );
}
