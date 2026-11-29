import { brotliCompressSync, gzipSync, constants } from "node:zlib";
import { hasPage } from "@/lib/statuses";
import { HTTP_CODES } from "@/lib/httpCodes";

// Serves a status-code page (/418, /503, /301 ...) with its real HTTP status.
// proxy.ts rewrites those addresses here (and next.config.ts sends /500 here).
// The page itself is built ahead of time (app/code/[code]) and served by the
// CDN; this route fetches that static page once, keeps it in memory, and
// returns it with the code as the status. No rendering per request.
// (The status is set here, not in the proxy: on Vercel a status set by the
// proxy at the edge makes Vercel swap the page for its own error text.)
export const dynamic = "force-dynamic";

/** The proxy lets this request through to the built page; nobody else gets /code/... */
const INTERNAL = "x-gpo-internal";

const built = new Map<number, string>();
// the same pages, compressed once (Vercel doesn't compress non-200 responses itself)
const packed = new Map<string, Buffer>();

function squeeze(n: number, html: string, enc: "br" | "gzip"): Buffer {
  const key = `${n}:${enc}`;
  let b = packed.get(key);
  if (!b) {
    b = enc === "br" ? brotliCompressSync(html, { params: { [constants.BROTLI_PARAM_QUALITY]: 9 } }) : gzipSync(html, { level: 9 });
    packed.set(key, b);
  }
  return b;
}

async function page(n: number, origin: string): Promise<string> {
  const hit = built.get(n);
  if (hit) return hit;
  try {
    const res = await fetch(new URL(`/code/${n}`, origin), {
      headers: { [INTERNAL]: "1" },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) throw new Error(String(res.status));
    const html = await res.text();
    built.set(n, html);
    return html;
  } catch {
    // never lose the status or hang: a small plain page with the way home
    const [name] = HTTP_CODES[n];
    return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${n} ${name} · Ghost Post Office</title><style>body{margin:0;min-height:100vh;display:grid;place-content:center;gap:1rem;text-align:center;background:#f5c3b2;color:#542430;font-family:Georgia,serif}a{color:#542430;font:600 1rem ui-monospace,monospace}</style></head><body><h1>${n} ${name}</h1><p><a href="/">Take me home</a></p></body></html>`;
  }
}

async function serve(req: Request, code: string, head: boolean) {
  const n = Number(code);
  if (!/^\d{3}$/.test(code) || !hasPage(n) || n === 404) {
    return new Response("Not found", { status: 404, headers: { "content-type": "text/plain; charset=utf-8" } });
  }
  const html = await page(n, new URL(req.url).origin);
  const accept = req.headers.get("accept-encoding") ?? "";
  const enc = /br/.test(accept) ? "br" : /gzip/.test(accept) ? "gzip" : null;
  const headers: Record<string, string> = {
    "content-type": "text/html; charset=utf-8",
    "cache-control": "private, no-cache, no-store, max-age=0, must-revalidate",
    "x-robots-tag": "noindex",
    vary: "Accept-Encoding",
  };
  if (enc) headers["content-encoding"] = enc;
  const body = enc ? new Uint8Array(squeeze(n, html, enc)) : html;
  return new Response(head ? null : body, { status: n, headers });
}

export async function GET(req: Request, ctx: { params: Promise<{ code: string }> }) {
  return serve(req, (await ctx.params).code, false);
}

export async function HEAD(req: Request, ctx: { params: Promise<{ code: string }> }) {
  return serve(req, (await ctx.params).code, true);
}
