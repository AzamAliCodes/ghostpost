# Return to Sender

A 404 page for the haX.baby 404 Hackathon (Transmission #002), world **FILE 04-B Cute, "The Pocket Post Office"**.

When a page moves, it sometimes leaves a ghost behind. A broken link is where you meet it. At the **Ghost Post Office**, a ghost is waiting. Ask it where its page went, then send it home, and you go home with it.

![The office at 1440px](docs/office-1440.png)

| 360px |
| --- |
| ![The office at 360px](docs/office-360.png) |

## What happens on a missing page

- **The way home comes first.** A plain explanation ("Nothing lives at /your/path anymore…"), a **Take me home** link and an address search sit at the top from the first paint. They work with JavaScript off and in a fresh tab with no history.
- **A burst of ghosts.** In the first two seconds every ghost in the office pops out of the middle and floats away, then the page's own ghost arrives. Skipped with reduced motion.
- **A different ghost for every broken link.** The ghost is picked from the path, so two different typos usually meet two different ghosts. Every real page, letter and stamp has its own ghost too.
- **A 404 stamp is pinned to the card,** with a round postmark that prints your path and today's date. It swings when you hover it.
- **The ghost** floats on the page, leans toward your cursor and wiggles when you poke it. Its greeting changes on your 2nd and 3rd visit, and on the 3rd it gives you a Junior Postmaster stamp.
- **Ask the ghost.** Its guess drifts out as text ("…I think it went to Letters…") and the best box lights up.
- **Send the ghost home.** Drag the ghost into one of three labelled boxes, or use the arrow keys and Enter, or the button. It flies into the cubby and you land on the real page.
- **The counter drawer** holds the stamp album (every wrong turn you've taken, kept in your browser), English, Hindi and Tamil, sound (off by default), Calm tide, and **Save my stamp**, a 1200×630 PNG postcard of your own postmarked stamp.

## Run it

```bash
npm i
npm run dev        # http://localhost:3000
npm run build && npm start   # production, as deployed
```

Requires Node 20 or later. Stack: Next.js 16 (App Router, Turbopack), React 19, TypeScript and plain CSS modules. Sound is Web Audio synthesis, so there are no audio files.

## How the 404 routing works

- `app/not-found.tsx` is the office. In the App Router, every URL that matches no route, shallow (`/ghost`) or nested (`/deep/lost/page`), is rendered with that page and sent with HTTP status **404**. Nothing redirects to `/404`.
- There is **no catch-all route** (`[...slug]`) and no rewrite, so a miss can never be masked as a 200.
- `skipTrailingSlashRedirect` is on, so `/deep/missing/route/` also answers 404 directly instead of a 308 first.
- `proxy.ts` (Next 16's name for middleware) copies the requested path into an `x-lost-path` request header. `not-found.tsx` is a server component that reads it, so the explanation, stamp, postmark and guesses are all in the first HTML.
- The proxy skips `/_next/`, `favicon.ico`, `sw.js` and `robots.txt`, and every asset URL is absolute, so CSS, JS, fonts, images and the favicon load with 200 even from a nested missing path.
- Real pages that return 200: `/`, `/letters`, `/stamps`, `/hours`, `/about`, `/contact`, `/lookup`.

### Verify it

```bash
curl -I https://<site>/this-does-not-exist     # HTTP/2 404
curl -I https://<site>/deep/lost/page           # HTTP/2 404
curl -I https://<site>/                         # HTTP/2 200
curl -I https://<site>/favicon.ico              # HTTP/2 200
```

`.github/workflows/check-404.yml` runs the same checks (GET and HEAD, never following redirects) after every production deploy, including every CSS, JS and font file referenced from a nested missing page. Set the repository variable `SITE_URL` to the live URL.

**About the console:** on a missing page, DevTools shows one red line, `Failed to load resource: the server responded with a status of 404`, for the page itself. That's the real 404 status the brief asks for, not a broken asset. There are no other errors or warnings.

## Forwarding guesses

`lib/ledger.ts` lists every real page with alias words, including Hindi and Tamil ones. `lib/match.ts` scores each page against the lost path:

`score = 0.6 × best word similarity + 0.4 × share of words that closely match`

Similarity uses optimal string alignment, so a swapped pair of letters costs one edit: `/abuot` goes to About and `/blgo/old-post` to Letters. A score of 0.7 or more makes the ghost confident ("I'm pretty sure it went to Letters. Shall we go?"). Below that, it says it isn't sure and offers its best three. Home is always one click away in the escape bar.

## Accessibility

- Skip link, landmarks, one `h1`, and a logical Tab order: skip link, sound, Take me home, search, Ask the ghost, the boxes, Send, Extras.
- The boxes are a radio group (arrow keys move, Enter sends), and dragging the ghost is never the only way. "Start over" and Escape bring the ghost back.
- `aria-live` announces the ghost's guess and the delivery. The ghost image has alt text, and decorative SVGs are hidden from screen readers.
- Body text is ink `#542430` on paper `#fff2cf` (11.28:1).
- The focus ring is a 2.4px ink outline, and touch targets are at least 44px.
- `prefers-reduced-motion` and the "Less motion" toggle stop the opening burst, float, wiggle and drift, and the ghost goes home without flying.
- Sound is off until you press "Sound: on". Every sound has a visual equivalent, and all audio stops when you leave the page.
- With JavaScript off, the explanation, Home, search, stamp and the three guesses (as plain links) all still work. Hindi and Tamil blocks set their own `lang`.

## Performance

- About 340 KB transferred on a cold first visit (the eight ghosts are about 120 KB of that, loaded after first paint).
- About 185 KB of that is gzipped JavaScript, almost all of it the Next.js and React runtime.
- The ghosts are WebP files, 7 to 40 KB each.
- The CSS is inlined into the HTML. On emulated Slow 3G (2 s latency, 50 KB/s), first contentful paint arrives at about 2.2 s, essentially as soon as the HTML lands.
- An offline service worker (`public/sw.js`) is network-first, so it never changes a live status code. When the network is gone, it serves the cached office.

## Project structure

```
app/            not-found.tsx (the office), real pages, layout, opengraph-image
components/     EscapeBar, HeroStamp (stamp + postmark), Counter (ghost, ask, boxes,
                delivery), GhostBurst, Drawer, StampAlbum, SoundToggle
lib/            ghosts (the cast), hash, match, ledger, address, i18n, storage, sound (Web Audio), postcard
proxy.ts        passes the lost path to the 404
public/art/     the eight ghosts (WebP, large and small) and a PNG for the social card
public/sw.js    offline counter
```

## Credits

- **Ghost illustrations.** Backgrounds were removed and the images resized for this project:
  - `ghost-1` (lantern) and `ghost-8` (purple hat): designed by [Freepik](https://www.freepik.com), free licence with attribution.
  - `ghost-3` (knit hat): iStock image 2164667934. **Needs a paid iStock licence before public use.**
  - `ghost-2`, `ghost-4`, `ghost-5`, `ghost-6`, `ghost-7`: found on Pinterest. **Original artists and licences not yet confirmed.**
- [Next.js](https://nextjs.org) and [React](https://react.dev): MIT License.
- [Manrope](https://fonts.google.com/specimen/Manrope) and [IBM Plex Mono](https://fonts.google.com/specimen/IBM+Plex+Mono): SIL Open Font License 1.1. Both are self-hosted through `next/font`. Georgia is a system font.
- The design tokens (colours, borders, shadows, radii, type scale) follow the official haX.baby Cute world specimen. No content or layout from the official samples is used.

## AI use

<!-- Team: add the AI disclosure here. -->
