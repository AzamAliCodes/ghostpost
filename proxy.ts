import { NextResponse, type NextRequest } from "next/server";

// PRD names this middleware.ts. Next 16 renamed middleware to proxy, so it lives
// here. It copies the requested path into a request header so the server-rendered
// 404 (app/not-found.tsx) can write it on the envelope with no JavaScript.
export function proxy(req: NextRequest) {
  const headers = new Headers(req.headers);
  headers.set("x-lost-path", req.nextUrl.pathname);
  return NextResponse.next({ request: { headers } });
}

export const config = {
  matcher: ["/((?!_next/|favicon.ico|sw.js|robots.txt).*)"],
};
