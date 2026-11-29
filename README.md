# Return to Shell

A 404 page for the haX.baby 404 Hackathon (Transmission #002), world **FILE 04-B Cute, "The Pocket Post Office"**.

In this town every web page is a hermit crab. When a page moves, it leaves its old shell empty on the sand, and a broken link is that empty shell. At the **Tidepool Forwarding Office**, Inkwell the octopus postmaster has a letter for the old shell. Help her deliver it, and the delivery takes you home.

![The office at 1440px](docs/office-1440.png)

| 360px |
| --- |
| ![The office at 360px](docs/office-360.png) |

## What happens on a missing page

- **Your URL grows its own shell.** A hash of the path picks the whorls, taper, pattern, tilt, colours and a name ("Speckled Bonnet Shell"). The same URL always grows the same shell, and a different typo grows a different one. It sits on a scalloped **404 postage stamp** with a round postmark that prints your path and the date.
- **Your path is pencilled on an envelope** as a street address: `/blog/old-post` becomes "Old Post, Blog Lane".
- **Hold the shell to your ear.** The whisper drifts out of the spiral and settles on where the page most likely moved. Then the crab that moved walks past wearing its new shell.
- **Deliver the letter** to one of three occupied shells, best guess first, by click, tap, drag, or arrow keys and Enter. A wax-stamp thunk, then you are on a real page.
- **The way home is always there.** A plain explanation, a "Take me home" link and an address search sit at the top of the page from the first paint. They work with JavaScript off and in a fresh tab with no history.
- **Inkwell remembers you.** Her greeting changes on your 2nd and 3rd visit, and on the 3rd she pins a Junior Postmaster stamp.

## Run it

```bash
npm i
npm run dev        # http://localhost:3000
npm run build && npm start   # production, as deployed
```

Requires Node 20 or later. Stack: Next.js 16 (App Router, Turbopack), React 19, TypeScript, plain CSS modules, inline SVG and Web Audio. There is no UI kit, animation library, image or audio file.

## How the 404 routing works

- `app/not-found.tsx` is the office. In the App Router, every URL that matches no route, shallow (`/ghost`) or nested (`/deep/lost/page`), is rendered with that page and sent with HTTP status **404**. Nothing redirects to `/404`.
- There is **no catch-all route** (`[...slug]`) and no rewrite in `next.config.ts` or `vercel.json`, so a miss can never be masked as a 200.
- `proxy.ts` (Next 16's name for middleware) copies the requested path into an `x-lost-path` request header. `not-found.tsx` is a server component that reads it, so the envelope, stamp, postmark and guesses are all in the first HTML, with no JavaScript needed.
- The proxy skips `/_next/`, `favicon.ico`, `sw.js` and `robots.txt`, and every asset URL is absolute, so CSS, JS, fonts and the favicon load with 200 even from a nested missing path.
- Real pages that return 200: `/`, `/letters`, `/stamps`, `/tide-chart`, `/about`, `/contact`, `/lookup`.

### Verify it

```bash
curl -I https://<site>/this-does-not-exist     # HTTP/2 404
curl -I https://<site>/deep/lost/page           # HTTP/2 404
curl -I https://<site>/                         # HTTP/2 200
curl -I https://<site>/favicon.ico              # HTTP/2 200
```

`.github/workflows/check-404.yml` runs the same checks (GET and HEAD, never following redirects) after every production deploy, including every CSS and JS file referenced from a nested missing page. Set the repository variable `SITE_URL` to the live URL.

**About the console:** on a missing page, DevTools shows one red line, `Failed to load resource: the server responded with a status of 404`, for the page itself. That's the real 404 status the brief asks for, not a broken asset. There are no other errors or warnings.

## Forwarding guesses

`lib/ledger.ts` lists every real page with alias words, including Hindi and Tamil ones. `lib/match.ts` scores each page against the lost path:

`score = 0.6 × best word similarity + 0.4 × share of words that closely match`

Similarity uses optimal string alignment, so a swapped pair of letters costs one edit: `/abuot` goes to About and `/blgo/old-post` to Letters. A score of 0.7 or more makes Inkwell confident ("The shell says Letters. I'd trust it."). Below that, she says the shell is mumbling and offers her best three. Home is always offered.

## Accessibility

- Skip link, landmarks, one `h1`, and a logical Tab order: skip link, sound, Take me home, search, listen, the shells, deliver, drawer.
- The shells are a radio group (arrow keys move, Enter delivers), and drag is never the only way. "Start over" and Escape put the letter back.
- `aria-live` announces the whisper and the delivery. Every SVG is either decorative or named, so the hero shell reads as "Speckled Bonnet Shell, the empty home of /blgo/old-post".
- Colours are the four brief colours only. Body text is ink `#542430` on paper `#fff2cf` (11.28:1).
- The focus ring is a 2.4px ink outline, and touch targets are at least 44px.
- `prefers-reduced-motion` and the Calm tide toggle turn off drift, bob, blink, ripples, the walking crab and the ghost's float. The whisper appears at once.
- Sound is off until you press "Sound: on". Every sound has a visual equivalent, and all audio stops when you leave the page.
- With JavaScript off, the explanation, Home, search, stamp, envelope and the three guesses (as plain links) all still work. Hindi and Tamil blocks set their own `lang`.

## Performance

- About 246 KB transferred on a cold first visit, under the 250 KB budget.
- About 185 KB of that is gzipped JavaScript, almost all of it the Next.js and React runtime. Our own code is about 25 KB.
- The CSS is inlined into the HTML. On emulated Slow 3G (2 s latency, 50 KB/s), first contentful paint arrives at about 2.2 s, essentially as soon as the HTML lands.
- No images or audio files: every illustration is inline SVG and every sound is synthesised.
- An offline service worker (`public/sw.js`) is network-first, so it never changes a live status code. When the network is gone, it serves the cached office.

## Project structure

```
app/            not-found.tsx (the office), real pages, layout, opengraph-image
components/     EscapeBar, HeroStamp, Shell, Envelope, Listen, Tidepool, Inkwell,
                Pool (delivery), Drawer, StampAlbum, SoundToggle
lib/            hash (FNV-1a, mulberry32), shell, match, ledger, address, i18n,
                storage, sound (Web Audio), postcard
proxy.ts        passes the lost path to the 404
public/sw.js    offline counter
```

## Credits

- [Next.js](https://nextjs.org) and [React](https://react.dev): MIT License.
- [Manrope](https://fonts.google.com/specimen/Manrope) and [IBM Plex Mono](https://fonts.google.com/specimen/IBM+Plex+Mono): SIL Open Font License 1.1. Both are self-hosted through `next/font`. Georgia is a system font.
- The design tokens (colours, borders, shadows, radii, type scale) follow the official haX.baby Cute world specimen. No content or layout from the official samples is used.
- All illustrations (Inkwell, the shells, stamps, tidepool, crab and ghost) are inline SVG made for this project. No stock or third-party images are used.

## AI use

<!-- Team: add the AI disclosure here. -->
