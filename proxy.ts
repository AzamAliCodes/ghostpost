import { NextResponse, type NextRequest } from "next/server";
import { hasPage, statusResponse } from "@/lib/statuses";
import { REDIRECT_TO } from "@/lib/httpCodes";

// 1) Any three-digit address that is a real HTTP status code (/200, /418,
//    /503, ...) gets a page in the site's style that really answers with that
//    code. Redirect codes (301, 302, 303, 307, 308) redirect. /404 is left
//    alone so it shows the normal ghost 404 page. Unknown numbers fall through
//    to the 404 page too.
// 2) Everything else: copy the requested path into a header so the
//    server-rendered 404 (app/not-found.tsx) can show it without JavaScript.
// (PRD names this middleware.ts; Next 16 calls it proxy.)
export function proxy(req: NextRequest) {
  const m = /^\/(\d{3})\/?$/.exec(req.nextUrl.pathname);
  if (m) {
    const code = Number(m[1]);
    if (REDIRECT_TO[code]) return NextResponse.redirect(new URL(REDIRECT_TO[code], req.url), code);
    if (code !== 404 && hasPage(code)) return statusResponse(code);
  }
  const headers = new Headers(req.headers);
  headers.set("x-lost-path", req.nextUrl.pathname);
  return NextResponse.next({ request: { headers } });
}

export const config = {
  matcher: ["/((?!_next/|favicon.ico|sw.js|robots.txt).*)"],
};
