// "Save": draws the page's own stamp (its status code, ghost and postmark) as a 1200x630 PNG postcard.
// Built from the ghost image (as a data URL); system fonts only, no network.

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

function scallops(x: number, y: number, w: number, h: number, r: number) {
  const dots: string[] = [];
  const nx = Math.round(w / (r * 2.6));
  const ny = Math.round(h / (r * 2.6));
  for (let i = 0; i <= nx; i++) {
    const cx = x + (w * i) / nx;
    dots.push(`<circle cx="${cx}" cy="${y}" r="${r}"/>`, `<circle cx="${cx}" cy="${y + h}" r="${r}"/>`);
  }
  for (let j = 1; j < ny; j++) {
    const cy = y + (h * j) / ny;
    dots.push(`<circle cx="${x}" cy="${cy}" r="${r}"/>`, `<circle cx="${x + w}" cy="${cy}" r="${r}"/>`);
  }
  return dots.join("");
}

// Text that always fits: wrap into at most `maxLines` lines no wider than
// `width`, using the largest size from `sizes` that works (measured with a
// canvas, in the same font the postcard uses).
let measureCtx: CanvasRenderingContext2D | null = null;
function measure(text: string, font: string) {
  if (typeof document !== "undefined") {
    measureCtx ??= document.createElement("canvas").getContext("2d");
    if (measureCtx) {
      measureCtx.font = font;
      return measureCtx.measureText(text).width;
    }
  }
  return text.length * 0.58 * parseFloat(font.replace(/^\D*/, "")); // rough fallback
}
function fit(text: string, width: number, sizes: number[], maxLines: number, font: (px: number) => string) {
  const words = text.split(/\s+/).filter(Boolean);
  for (const px of sizes) {
    const lines: string[] = [];
    let cur = "";
    let ok = true;
    for (const w of words) {
      const next = cur ? `${cur} ${w}` : w;
      if (measure(next, font(px)) <= width) cur = next;
      else {
        if (!cur || measure(w, font(px)) > width) { ok = false; break; }
        lines.push(cur);
        cur = w;
      }
    }
    if (cur) lines.push(cur);
    if (ok && lines.length <= maxLines) return { px, lines };
  }
  // last resort: smallest size, cut the end off with an ellipsis
  const px = sizes[sizes.length - 1];
  let line = text;
  while (line.length > 1 && measure(`${line}…`, font(px)) > width) line = line.slice(0, -1);
  return { px, lines: [`${line}…`] };
}

export function postcardSvg(opts: { ghost: string; path: string; address: string; date: string; headline: string; office: string; code?: number }) {
  const { path, address, date, headline, office } = opts;
  const code = opts.code ?? 404;
  const shell = `<image href="${opts.ghost}" x="120" y="150" width="340" height="340"/>`;
  const sx = 90, sy = 70, sw = 420, sh = 500;
  const short = path.length > 30 ? `${path.slice(0, 29)}…` : path;
  // Right-hand side, laid out top to bottom so nothing overlaps or runs off the card.
  const W = 530;
  const head = fit(headline, W, [58, 52, 46, 40, 35, 30], 3, (px) => `700 ${px}px Georgia, serif`);
  const lh = Math.round(head.px * 1.12);
  let y = 150 + head.px * 0.8;
  const headSvg = `<text x="620" y="${y}" font-family="Georgia, serif" font-weight="700" font-size="${head.px}" fill="#542430">${head.lines.map((l, i) => `<tspan x="620" dy="${i ? lh : 0}">${esc(l)}</tspan>`).join("")}</text>`;
  y += (head.lines.length - 1) * lh + 34;
  const pathSvg = `<rect x="620" y="${y}" width="${Math.min(W, 24 + short.length * 15)}" height="44" rx="6" fill="#fff2cf" stroke="#542430" stroke-opacity=".3"/>
<text x="632" y="${y + 29}" font-family="Courier New, monospace" font-size="24" fill="#542430">${esc(short)}</text>`;
  y += 44 + 52;
  const addr = fit(address, W, [26, 23, 20], 2, (px) => `400 ${px}px Georgia, serif`);
  const addrSvg = `<text x="620" y="${y}" font-family="Georgia, serif" font-size="${addr.px}" fill="#542430"><tspan x="620">Last seen at</tspan>${addr.lines.map((l) => `<tspan x="620" dy="${Math.round(addr.px * 1.3)}">${esc(l)}</tspan>`).join("")}</text>`;
  const right = [headSvg, pathSvg, addrSvg].join("\n");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
<rect width="1200" height="630" fill="#f5c3b2"/>
<g transform="rotate(-5 300 320)">
  <rect x="${sx + 6}" y="${sy + 6}" width="${sw}" height="${sh}" fill="#e5ab9e"/>
  <mask id="m"><rect x="0" y="0" width="1200" height="630" fill="#fff"/><g fill="#000">${scallops(sx, sy, sw, sh, 9)}</g></mask>
  <rect x="${sx}" y="${sy}" width="${sw}" height="${sh}" fill="#ffe1cf" mask="url(#m)"/>
  <rect x="${sx + 22}" y="${sy + 22}" width="${sw - 44}" height="${sh - 44}" fill="none" stroke="#ad6960" stroke-width="2" stroke-dasharray="7 5"/>
  <text x="${sx + 44}" y="${sy + 100}" font-family="Georgia, serif" font-weight="700" font-size="64" fill="#542430">${code}</text>
  ${shell}
  <text x="${sx + sw / 2}" y="${sy + sh - 44}" text-anchor="middle" font-family="Courier New, monospace" font-weight="700" font-size="14" letter-spacing="2" fill="#542430">${code} · GHOST POST OFFICE</text>
</g>
<g transform="translate(470 120) rotate(14)" fill="none" stroke="#542430" stroke-width="3">
  <circle r="74"/><circle r="50"/>
  <text y="4" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="30" fill="#542430" stroke="none">${code}</text>
  <text y="28" text-anchor="middle" font-family="Courier New, monospace" font-weight="700" font-size="14" fill="#542430" stroke="none">${esc(date)}</text>
  <path d="M-150 -10 q 25 -14 50 0 t 50 0 M-150 12 q 25 -14 50 0 t 50 0 M-150 34 q 25 -14 50 0 t 50 0" stroke-width="2.6"/>
</g>
${right}
<text x="620" y="560" font-family="Courier New, monospace" font-weight="700" font-size="18" letter-spacing="3" fill="#542430">${esc(office.toUpperCase())}</text>
</svg>`;
}

/** Renders the postcard to a PNG (or falls back to the SVG). Returns an object URL. */
export async function renderPostcard(svg: string): Promise<{ url: string; ext: "png" | "svg" }> {
  const svgUrl = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
  try {
    const img = new Image();
    img.decoding = "async";
    img.src = svgUrl;
    await img.decode();
    const canvas = document.createElement("canvas");
    canvas.width = 1200;
    canvas.height = 630;
    canvas.getContext("2d")!.drawImage(img, 0, 0);
    const png = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/png"));
    if (!png) return { url: svgUrl, ext: "svg" };
    URL.revokeObjectURL(svgUrl);
    return { url: URL.createObjectURL(png), ext: "png" };
  } catch {
    return { url: svgUrl, ext: "svg" };
  }
}
