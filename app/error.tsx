"use client";

import { SitePage } from "@/components/SitePage";

// Server errors (HTTP 500) get the same treatment as missing pages: a ghost,
// a stamp with the real status code, and a clear way out.
export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <SitePage title="Something broke on our side." status={{ code: 500, label: "Error" }}>
      <p className="copy">It&apos;s not you. A ghost knocked something over. Try again, or go home.</p>
      <p style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap" }}>
        <button type="button" className="button" onClick={() => reset()}>
          Try again
        </button>
        <a className="button" href="/">
          Take me home
        </a>
      </p>
    </SitePage>
  );
}
