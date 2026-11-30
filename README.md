# Return to Sender

A 404 page for the haX.baby 404 Hackathon (Transmission #002), world **FILE 04-B Cute, "The Pocket Post Office"**.

When a page moves, it sometimes leaves a ghost behind. A broken link is where you meet it. At the **Ghost Post Office**, a ghost is waiting. Ask it where its page went, then send it home, and you go home with it.

![A broken link at 1440px: the ghost has just explained what 404 means](docs/office-1440.png)

![Home: the stamp wall, one stamp per status code](docs/stamp-wall.png)

| 360px | A status-code page (/418) |
| --- | --- |
| ![A broken link on a phone, after asking the ghost](docs/office-360.png) | ![The 418 page, after asking the ghost](docs/status-418.png) |

## What happens on a missing page

- **A stamp first.** Every error page (the 404 and each status-code page) opens with its big stamp and a round postmark (RETURNED · the path · your date), which floats away to show the page.
- **The way home comes first.** A plain explanation ("Nothing lives at /your/path anymore…"), a **Take me home** link sit at the top from the first paint. They work with JavaScript off and in a fresh tab with no history.
- **A burst of ghosts.** When you open the site (a fresh visit or a refresh), every ghost pops out of the middle with a big "Boo!" and floats away; on a status-code page it comes right after the stamp intro. On Home it only comes when you open the site; every error page (the 404 and each status-code page) gets its Boo each time it opens. The sound button only switches sound on or off; it never replays the Boo. Skipped with reduced motion.
- **One ghost per address.** Any broken link meets the lantern ghost. Every real HTTP status code (/200 … /511) has its own page, ghost, stamp and postmark, and the stamp wall on Home shows ten of them.
- **A 404 stamp is pinned to the card,** with a round postmark that prints your path and today's date. It swings when you hover it.
- **The ghost** floats on the page, leans toward your cursor and wiggles when you poke it. Its greeting changes on your 2nd and 3rd visit.
- **Ask the ghost.** The ghost tells you what the code means (404, 410, 503 …): the answer types into its chat bubble while the ghost says it out loud, in English or Hindi, in a small childish voice. The Home box lights up. Its voice lines are pre-made with [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) (open source, Apache-2.0), pitched up a little, and shipped as small mp3s in `public/voice/`.
- **Send the ghost home.** Drag the ghost into one of three labelled boxes, or use the arrow keys and Enter, or the button. It flies into the cubby and you land on the real page.
- **Save** (memory-card button) opens a preview of a 1200×630 postcard of your stamp, postmark and ghost, with a little burst of stamps and letters; **Download** saves it as a PNG. Language (EN · हि) and sound sit in the top corner.

## Run it

```bash
npm i
npm run dev        # http://localhost:3000
npm run build && npm start   # production, as deployed
```

Requires Node 20 or later. Stack: Next.js 16 (App Router, Turbopack), React 19, TypeScript and plain CSS modules. Most sounds are Web Audio synthesis; two short CC0 clips live in `public/sounds/`.

## How the 404 routing works

- `app/not-found.tsx` is the office. In the App Router, every URL that matches no route, shallow (`/ghost`) or nested (`/deep/lost/page`), is rendered with that page and sent with HTTP status **404**. Nothing redirects to `/404`.
- There is **no catch-all route** (`[...slug]`) and no rewrite, so a miss can never be masked as a 200.
- `skipTrailingSlashRedirect` is on, so `/deep/missing/route/` also answers 404 directly instead of a 308 first.
- `proxy.ts` (Next 16's name for middleware) copies the requested path into an `x-lost-path` request header. `not-found.tsx` is a server component that reads it, so the explanation, stamp, postmark and guesses are all in the first HTML.
- The proxy skips `/_next/`, `favicon.ico`, `sw.js` and `robots.txt`, and every asset URL is absolute, so CSS, JS, fonts, images and the favicon load with 200 even from a nested missing path.
- **Every real HTTP status code has a page.** Any address like `/401`, `/429` or `/502` answers with that exact code and looks like the 404 page: its stamp appears big for a second and floats away, then the page shows the code's own stamp and round postmark (code + the visitor's date), its ghost with a one-line note, Take me home, and the boxes to send the ghost home. Redirect codes (301, 302, 303, 307, 308) also show their page: they answer with the real code but without a Location header, so the browser shows the page instead of jumping. (Earlier builds sent 301/308 as real redirects, which browsers remember; the first page a browser loads now sends `Clear-Site-Data: "cache"` once, so those addresses open their page again.) Codes that can't carry a page (1xx, 204, 205, 304, and 407, which browsers refuse to show from a website) and unknown numbers show the normal 404. Each code page is built ahead of time (`app/code/[code]`); `proxy.ts` sends these addresses to `app/s/[code]`, which returns that page with the real status code. (`lib/httpCodes.ts` lists them); `/404` itself always shows the ghost 404 page.
- Every page shows its real status code on a small stamp: 200 on real pages, 404 on missing ones, and 500 on the error page (`app/error.tsx`), which looks like the rest of the site.
- **Home is the stamp wall:** one stamp per HTTP status code, and each one opens a page that really answers with that code: `/200`, `/301` (to /), `/302` (to the About section), `/400`, `/403`, `/404`, `/410`, `/418`, `/500`, `/503`. Hover or focus a stamp to flip it and read its ghost's note. Every round postmark shows the page's own code and the visitor's date.
- Real pages that return 200: `/` (the whole site: stamp wall plus a short About section).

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

`lib/ledger.ts` lists every real page with alias words, including Hindi ones. `lib/match.ts` scores each page against the lost path:

`score = 0.6 × best word similarity + 0.4 × share of words that closely match`

Similarity uses optimal string alignment, so a swapped pair of letters costs one edit: `/abuot` goes to About and `/blgo/old-post` to Letters. A score of 0.7 or more makes the ghost confident ("I'm pretty sure it went to Letters. Shall we go?"). Below that, it says it isn't sure and offers its best three. Home is always one click away in the escape bar.

## Accessibility

- Skip link, landmarks, one `h1`, and a logical Tab order: skip link, language, sound, Take me home, the ghost (poke), Ask the ghost, the boxes, Send, Save.
- The boxes are a radio group (arrow keys move, Enter sends), and dragging the ghost is never the only way. "Start over" and Escape bring the ghost back.
- `aria-live` announces the ghost's answer and the delivery. The ghost image has alt text, and decorative SVGs are hidden from screen readers.
- Body text is ink `#542430` on paper `#fff2cf` (11.28:1).
- The focus ring is a 2.4px ink outline, and touch targets are at least 44px.
- `prefers-reduced-motion` and reduced motion stops the opening burst, float, wiggle and drift, and the ghost goes home without flying.
- Sound is switched on by default but stays silent until your first click or key press (no audio ever plays on load). The first click plays the Boo; the speaker button in the corner mutes it, and that choice is remembered. Every sound has a visual equivalent, and all audio stops when you leave the page.
- With JavaScript off, the explanation, Home, stamp and the three guesses (as plain links) all still work. Hindi blocks set their own `lang`.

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
                delivery), GhostBurst, SaveStamp, LangSwitch, SoundToggle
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
  - `ghost-9` (scarf and coffee, the 400 ghost): Vecteezy image 68508609 ("Spooky season clipart retro cute halloween ghost"). **Vecteezy's free licence requires attribution; check it (or buy a Pro licence) before public use.**
- **Sounds:** "Classic Ghost Sound" by mosaichorse and "laugh002" by insanity54, both [CC0](https://creativecommons.org/publicdomain/zero/1.0/) on [Freesound](https://freesound.org) (sounds 541635 and 325460), trimmed.
- **Paper and stamp sounds**, all [CC0](https://creativecommons.org/publicdomain/zero/1.0/) on Freesound, trimmed and levelled: "traditional stamp" by I.fekry (470710), "Thump" by mpuffenbarger (683031), "Paper Crumple 1" by WasabiWielder (334201), "Page Flip" by qubodup (442858), "Sliding Envelope into Drawer" by MTJohnson (444426), "rustling paper" by keweldog (181774). Every other sound is synthesised with Web Audio.
- **Ghost voice:** made with [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) by hexgrad (Apache-2.0), voices af_heart (English) and hf_alpha (Hindi), via [kokoro-onnx](https://github.com/thewh1teagle/kokoro-onnx) (MIT).
- [Next.js](https://nextjs.org) and [React](https://react.dev): MIT License.
- [Manrope](https://fonts.google.com/specimen/Manrope) and [IBM Plex Mono](https://fonts.google.com/specimen/IBM+Plex+Mono): SIL Open Font License 1.1. Both are self-hosted through `next/font`. Georgia is a system font.
- The design tokens (colours, borders, shadows, radii, type scale) follow the official haX.baby Cute world specimen. No content or layout from the official samples is used.
