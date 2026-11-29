import { headers } from "next/headers";
import Link from "next/link";

// Phase (a) stub. Next.js serves this with HTTP 404 for every unmatched path,
// shallow or nested. The path arrives via the x-lost-path header set in proxy.ts.
function readPath(raw: string | null) {
  try {
    return decodeURIComponent(raw ?? "").slice(0, 80);
  } catch {
    return (raw ?? "").slice(0, 80);
  }
}

export default async function NotFound() {
  const path = readPath((await headers()).get("x-lost-path")) || "this address";

  return (
    <div className="page">
      <title>Return to Shell · this page moved</title>
      <main id="main" className="card">
        <h1 className="headline">This page moved shells.</h1>
        <p className="copy">
          Nothing lives at <span className="bar-url">{path}</span> anymore. The page moved, or it never
          lived here. You didn&apos;t do anything wrong.
        </p>
        <Link className="exit" href="/">Take me home</Link>
      </main>
    </div>
  );
}
