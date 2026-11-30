import { NextResponse, type NextRequest } from "next/server";
import { hasPage } from "@/lib/statuses";

// 1) Any three-digit address that is a real HTTP status code (/200, /418,
//    /503, ...) shows the code page (app/code/[code], served by app/s/[code]
//    so it answers with that exact status code). Redirect codes (301, 302, ...) get a page too: they are
//    sent without a Location header, so the browser shows the page instead of jumping.
//    /404 and unknown numbers fall through to the normal ghost 404 page.
// 2) Everything else: copy the requested path into a header so the
//    server-rendered 404 (app/not-found.tsx) can show it without JavaScript.
// 3) Once per browser (locally), the first page it loads also clears its HTTP cache.
//    Earlier versions sent /301 and /308 as permanent redirects, which browsers
//    remember forever; clearing the cache once lets those pages open again.
// (The hackathon brief calls this middleware.ts; Next 16 calls it proxy.)
const CLEARED = "gpo_cache_v2";

export async function proxy(req: NextRequest) {
  // /500: on Vercel any 500 answered by a server function is swapped for
  // Next's own 500 page, so the proxy answers /500 itself with our prebuilt
  // 500 page (the same page every other code gets) and the real 500 status.
  if (/^\/500\/?$/.test(req.nextUrl.pathname)) {
    const page = await fetch(new URL("/code/500", req.url), { headers: { "x-gpo-internal": "1" } }).catch(() => null);
    if (page?.ok) {
      return new NextResponse(page.body, {
        status: 500,
        headers: { "content-type": "text/html; charset=utf-8", "cache-control": "private, no-cache, no-store, max-age=0, must-revalidate", "x-robots-tag": "noindex" },
      });
    }
  }
  const res = route(req);
  // (local only: it was needed for browsers that had seen the old dev builds)
  const local = /^(localhost|127\.0\.0\.1)$/.test(req.nextUrl.hostname);
  if (local && req.headers.get("sec-fetch-dest") === "document" && !req.cookies.has(CLEARED)) {
    res.headers.set("Clear-Site-Data", '"cache"');
    res.cookies.set(CLEARED, "1", { maxAge: 60 * 60 * 24 * 365, path: "/", sameSite: "lax" });
  }
  return res;
}

function route(req: NextRequest) {
  // /code/... and /s/... are internal (the built pages and the route that sends
  // them): opened directly, they are just a missing page.
  const internal = req.headers.get("x-gpo-internal") === "1" && req.nextUrl.pathname.startsWith("/code/");
  if (!internal && /^\/(code|s)(\/|$)/.test(req.nextUrl.pathname)) {
    const headers = new Headers(req.headers);
    headers.set("x-lost-path", req.nextUrl.pathname);
    return NextResponse.rewrite(new URL("/__gpo-missing", req.url), { request: { headers } });
  }
  const m = /^\/(\d{3})\/?$/.exec(req.nextUrl.pathname);
  if (m) {
    const code = Number(m[1]);
    if (code !== 404 && hasPage(code)) {
      // app/s/[code]/route.ts sets the real status (a status set here is replaced by Vercel's own error page)
      return NextResponse.rewrite(new URL("/s/" + code, req.url));
    }
  }
  const headers = new Headers(req.headers);
  headers.set("x-lost-path", req.nextUrl.pathname);
  return NextResponse.next({ request: { headers } });
}

export const config = {
  matcher: ["/((?!_next/|art/|sounds/|voice/|favicon.ico|sw.js|robots.txt).*)"],
};
