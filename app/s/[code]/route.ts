import { hasPage } from "@/lib/statuses";

// Serves a status-code page (/418, /503, /301 ...) with its real HTTP status.
// proxy.ts rewrites those addresses here. This handler renders the page at
// /code/<code> and sends it back with the code as the status. Setting the
// status here (and not in the proxy) matters on Vercel: a status set by the
// proxy at the edge makes Vercel swap the page for its own error text.
export const dynamic = "force-dynamic";

async function serve(req: Request, code: string, head: boolean) {
  const n = Number(code);
  // only reachable through the proxy (it sets this header), and only for real codes
  if (req.headers.get("x-code-page") !== code || !hasPage(n) || n === 404) {
    return new Response("Not found", { status: 404, headers: { "content-type": "text/plain; charset=utf-8" } });
  }
  const url = new URL(`/code/${n}`, req.url);
  const page = await fetch(url, {
    headers: { "x-code-page": code, "user-agent": req.headers.get("user-agent") ?? "" },
    cache: "no-store",
  });
  const html = await page.text();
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
