import { notFound } from "next/navigation";
import { HTTP_CODES } from "@/lib/httpCodes";
import { hasPage } from "@/lib/statuses";
import { CodeView } from "@/components/CodeView";

// The page behind /200, /418, /503 and every other status code. Every one is
// built ahead of time (plain HTML, no work per request). app/s/[code] sends it
// with the real status code; proxy.ts never lets anyone open /code/... directly.
// It looks like the 404 office: a stamp with the code, the code's ghost, and
// the boxes to send it home.
export const dynamic = "force-static";
export const dynamicParams = false;
export function generateStaticParams() {
  return Object.keys(HTTP_CODES)
    .map(Number)
    .filter((c) => hasPage(c) && c !== 404)
    .map((c) => ({ code: String(c) }));
}

export default async function CodePage({ params }: { params: Promise<{ code: string }> }) {
  const { code: raw } = await params;
  const code = Number(raw);
  if (!hasPage(code) || code === 404) notFound();

  return <CodeView code={code} />;
}
