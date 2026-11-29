import { GHOSTS } from "./ghosts";
import { postmarkDate } from "./dates";
import { HTTP_CODES } from "./httpCodes";

// The stamp collection: one stamp per HTTP status code. Every stamp links to a
// page that really answers with that code (check with curl -I).
export type StatusStamp = {
  code: number;
  label: string; // short meaning, shown on the stamp
  path: string; // where the stamp leads
  ghost: number; // index into GHOSTS
  title?: string; // headline on the status page (pages we serve ourselves)
  text?: string;
  redirect?: string; // for 301 / 302
  note: string; // the ghost's note on the back of the stamp
};

export const STATUSES: StatusStamp[] = [
  { code: 200, label: "OK", path: "/200", ghost: 2, title: "All good.", text: "This page is right where it should be. Everyone is home.", note: "All good. Everyone is home." },
  { code: 301, label: "Moved for good", path: "/301", ghost: 4, redirect: "/", note: "Packed up and moved for good. Follow me." },
  { code: 302, label: "Moved for now", path: "/302", ghost: 5, redirect: "/#about", note: "Just popped out. Back soon." },
  { code: 400, label: "Bad request", path: "/400", ghost: 3, title: "That request looked odd.", text: "We couldn't read that one. Check the address and try again.", note: "Huh? I didn't get that." },
  { code: 403, label: "Staff only", path: "/403", ghost: 7, title: "Staff only.", text: "This room is for postmasters. You're not in trouble, it's just locked.", note: "Sorry, staff only. Hmph." },
  { code: 404, label: "Not found", path: "/404", ghost: 6, note: "Nobody lives here anymore. Only me." },
  { code: 410, label: "Gone for good", path: "/410", ghost: 3, title: "This page is gone for good.", text: "It packed its bags and left no address. Even the ghost moved out.", note: "Gone, and it isn't coming back." },
  { code: 418, label: "I'm a teapot", path: "/418", ghost: 1, title: "I'm a teapot.", text: "We can't brew coffee here. We are a teapot. (This is a real HTTP code.)", note: "Tea, yes. Coffee, never." },
  { code: 500, label: "Server error", path: "/500", ghost: 0, title: "Something broke on our side.", text: "It's not you. A ghost knocked something over.", note: "Oops. I dropped the lantern." },
  { code: 503, label: "Closed for now", path: "/503", ghost: 4, title: "Closed for a moment.", text: "The ghosts are on a tea break. Try again soon.", note: "Tea break. Back in a minute." },
];

export const statusFor = (code: number) => STATUSES.find((s) => s.code === code)!;

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** A small, complete HTML page for codes we serve from route handlers (403, 410, 418, 500, 503). */
/** True if we can show a page for this code (it exists and may carry a body). */
export const hasPage = (code: number) => code in HTTP_CODES && !(code >= 300 && code < 400 && code !== 300);

export function statusResponse(code: number): Response {
  // The ten stamps on the wall have hand-written words; every other code gets
  // its official name and a one-line note from lib/httpCodes.ts.
  const known = STATUSES.find((x) => x.code === code);
  const [name, line] = HTTP_CODES[code] ?? ["Status " + code, ""];
  const s: StatusStamp = known ?? { code, label: name, path: "/" + code, ghost: code % GHOSTS.length, title: name + ".", text: line, note: line };
  const g = GHOSTS[s.ghost];
  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>${code} ${esc(s.label)} · Ghost Post Office</title>
<link rel="icon" href="/favicon.ico">
<style>
:root{--paper:#fff2cf;--ink:#542430;--frame:#f5c3b2;--wax:#b87579;--dash:#945564;--stamp:#ffe1cf;--stamp-dash:#ad6960;--stamp-shadow:#e5ab9e}
*{box-sizing:border-box}html{background:var(--frame);color:var(--ink)}
body{margin:0;min-height:100vh;display:grid;place-items:center;padding:1.5rem;font:400 1rem/1.55 "Segoe UI",system-ui,sans-serif}
main{position:relative;width:min(100%,34rem);background:var(--paper);border:1.6px dashed var(--dash);border-radius:20px 6.4px;box-shadow:6px 6px 0 var(--wax);padding:2rem 1.6rem 1.6rem}
.stamp{display:inline-flex;align-items:baseline;gap:.35rem;background:var(--stamp);border:1.6px dashed var(--stamp-dash);box-shadow:3px 3px 0 var(--stamp-shadow);transform:rotate(-4deg);padding:.2rem .55rem}
.row{display:flex;align-items:center;gap:1rem}.postmark{width:5.2rem;height:auto;transform:rotate(-10deg);color:var(--ink)}
.code{font:700 1.4rem/1 Georgia,serif}.label{font:600 .66rem/1 ui-monospace,"Courier New",monospace;letter-spacing:.12em;text-transform:uppercase}
img{position:absolute;top:-2.6rem;right:1rem;width:7.5rem;height:auto;transform:rotate(6deg)}
h1{font:700 1.85rem/1.1 Georgia,serif;margin:1rem 7rem 0 0}p{margin:.8rem 0 1.2rem}
nav{display:flex;flex-wrap:wrap;gap:.6rem}
a{font:600 .82rem/1 ui-monospace,"Courier New",monospace;color:var(--ink);border:.8px solid var(--ink);border-radius:4px;padding:.8rem 1rem;text-decoration:none}
a.home{background:var(--ink);color:var(--paper)}a:focus-visible{outline:2.4px solid var(--ink);outline-offset:2px}
@media (max-width:30rem){img{width:5rem;top:-1.8rem}h1{margin-right:0}.row{flex-wrap:wrap;padding-right:4.6rem;gap:.6rem}.postmark{width:4.2rem}}
</style></head><body><main>
<div class="row"><span class="stamp" title="HTTP ${code} ${esc(s.label)}"><span class="code">${code}</span><span class="label">${esc(s.label)}</span></span>
<svg class="postmark" viewBox="0 0 140 140" aria-hidden="true"><defs><path id="ring" d="M70 70m-51 0a51 51 0 1 1 102 0a51 51 0 1 1 -102 0"/></defs>
<g fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="70" cy="70" r="62"/><circle cx="70" cy="70" r="40"/></g>
<text fill="currentColor" font-family="ui-monospace,Courier New,monospace" font-weight="600" font-size="9.5" letter-spacing=".5"><textPath href="#ring" startOffset="50%" text-anchor="middle">${esc(s.label.toUpperCase())} · ${esc(s.path)} · GHOST POST</textPath></text>
<text x="70" y="70" text-anchor="middle" fill="currentColor" font-family="Georgia,serif" font-weight="700" font-size="24">${code}</text>
<text x="70" y="86" text-anchor="middle" fill="currentColor" font-family="ui-monospace,Courier New,monospace" font-weight="600" font-size="10.5" data-local-date>${postmarkDate(new Date(), "Asia/Kolkata")}</text></svg></div>
<img src="${g.src}" width="${g.w}" height="${g.h}" alt="${esc(g.alt)}">
<h1>${esc(s.title ?? s.label)}</h1>
<p>${esc(s.text ?? "")}</p>
<nav><a class="home" href="/">Take me home</a><a href="/#stamps">All stamps</a></nav>
<script>document.querySelectorAll("[data-local-date]").forEach(function(e){e.textContent=new Intl.DateTimeFormat("en-GB",{day:"2-digit",month:"short",year:"numeric"}).format(new Date()).toUpperCase().replace("SEPT","SEP")})</script>
</main></body></html>`;
  return new Response(html, { status: code, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } });
}
