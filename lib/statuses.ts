import { GHOSTS } from "./ghosts";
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
  note: string; // the ghost's note on the back of the stamp
};

export const STATUSES: StatusStamp[] = [
  { code: 200, label: "OK", path: "/200", ghost: 2, title: "All good.", text: "This page is right where it should be. Everyone is home.", note: "All good. Everyone is home." },
  { code: 301, label: "Moved for good", path: "/301", ghost: 4, title: "This page moved for good.", text: "It packed up and moved to a new address. Take the ghost home and we'll help you find it.", note: "Packed up and moved for good. Follow me." },
  { code: 302, label: "Moved for now", path: "/302", ghost: 5, title: "This page popped out for a bit.", text: "It's somewhere else for now and will be back. Head home in the meantime.", note: "Just popped out. Back soon." },
  { code: 400, label: "Bad request", path: "/400", ghost: 8, title: "That request looked odd.", text: "We couldn't read that one. Check the address and try again.", note: "Huh? I didn't get that." },
  { code: 403, label: "Staff only", path: "/403", ghost: 7, title: "Staff only.", text: "This room is for postmasters. You're not in trouble, it's just locked.", note: "Sorry, staff only. Hmph." },
  { code: 404, label: "Not found", path: "/404", ghost: 0, note: "Nobody lives here anymore. Only me." },
  { code: 410, label: "Gone for good", path: "/410", ghost: 3, title: "This page is gone for good.", text: "It packed its bags and left no address. Even the ghost moved out.", note: "Gone, and it isn't coming back." },
  { code: 418, label: "I'm a teapot", path: "/418", ghost: 1, title: "I'm a teapot.", text: "We can't brew coffee here. We are a teapot. (This is a real HTTP code.)", note: "Tea, yes. Coffee, never." },
  { code: 500, label: "Server error", path: "/500", ghost: 6, title: "Something broke on our side.", text: "It's not you. A ghost knocked something over.", note: "Oops. I dropped the lantern." },
  { code: 503, label: "Closed for now", path: "/503", ghost: 4, title: "Closed for a moment.", text: "The ghosts are on a tea break. Try again soon.", note: "Tea break. Back in a minute." },
];

export const statusFor = (code: number) => STATUSES.find((s) => s.code === code)!;

/** True if we can show a page for this code (it exists and may carry a body). */
// 407 is left out: browsers refuse to show a 407 page from a website (it's kept for proxies).
export const hasPage = (code: number) => code in HTTP_CODES && code !== 407;
