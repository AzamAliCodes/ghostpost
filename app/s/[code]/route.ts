import { hasPage } from "@/lib/statuses";
import { HTTP_CODES } from "@/lib/httpCodes";

// Serves a status-code page (/418, /503, /301 ...) with its real HTTP status.
// proxy.ts rewrites those addresses here. This handler renders the page at
// /code/<code> and sends it back with the code as the status. Setting the
// status here (and not in the proxy) matters on Vercel: a status set by the
// proxy at the edge makes Vercel swap the page for its own error text.
export const dynamic = "force-dynamic";

async function serve(req: Request, code: string, head: boolean) {
  const n = Number(code);
  // only reachable through the proxy (it sets this header), or the /500 rewrite
  // in next.config.ts, and only for real codes
  const viaProxy = req.headers.get("x-code-page") === code;
  if ((!viaProxy && n !== 500) || !hasPage(n) || n === 404) {
    return new Response("Not found", { status: 404, headers: { "content-type": "text/plain; charset=utf-8" } });
  }
  const url = new URL(`/code/${n}`, req.url);
  let html: string;
  try {
    const page = await fetch(url, {
      headers: { "x-code-page": code, "user-agent": req.headers.get("user-agent") ?? "" },
      cache: "no-store",
      signal: AbortSignal.timeout(12000),
    });
    if (!page.ok) throw new Error(`page ${page.status}`);
    html = await page.text();
  } catch {
    // never hang or lose the status: a small plain page with the way home
    const [name] = HTTP_CODES[n];
    html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${n} ${name} · Ghost Post Office</title><style>body{margin:0;min-height:100vh;display:grid;place-content:center;gap:1rem;text-align:center;background:#f5c3b2;color:#542430;font-family:Georgia,serif}a{color:#542430;font:600 1rem ui-monospace,monospace}</style></head><body><h1>${n} ${name}</h1><p><a href="/">Take me home</a></p></body></html>`;
  }
  return new Response(head ? null : html, {
    status: n,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "private, no-cache, no-store, max-age=0, must-revalidate",
      "x-robots-tag": "noindex",
    },
  });
}

export async function GET(req: Request, ctx: { params: Promise<{ code: string }> }) {
  return serve(req, (await ctx.params).code, false);
}

export async function HEAD(req: Request, ctx: { params: Promise<{ code: string }> }) {
  return serve(req, (await ctx.params).code, true);
}
