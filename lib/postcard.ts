// "Save my stamp": draws the visitor's own 404 stamp as a 1200x630 PNG postcard.
// Built from the shell SVG already on the page; system fonts only, no network.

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

// Two lines for the headline: split near the middle at a space.
function headLines(h: string): string[] {
  const words = h.split(" ");
  if (words.length < 3) return [h];
  const cut = Math.ceil(words.length / 2) + (words.length % 2 ? 0 : 1);
  return [words.slice(0, cut).join(" "), words.slice(cut).join(" ")];
}

export function postcardSvg(opts: { shellSvg: string; path: string; shellName: string; date: string; headline: string; office: string }) {
  const { path, shellName, date, headline, office } = opts;
  const shell = opts.shellSvg.replace("<svg", '<svg x="150" y="150" width="300" height="300"');
  const sx = 90, sy = 70, sw = 420, sh = 500;
  const short = path.length > 30 ? `${path.slice(0, 29)}…` : path;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
<rect width="1200" height="630" fill="#f5c3b2"/>
<g transform="rotate(-5 300 320)">
  <rect x="${sx + 6}" y="${sy + 6}" width="${sw}" height="${sh}" fill="#e5ab9e"/>
  <mask id="m"><rect x="0" y="0" width="1200" height="630" fill="#fff"/><g fill="#000">${scallops(sx, sy, sw, sh, 9)}</g></mask>
  <rect x="${sx}" y="${sy}" width="${sw}" height="${sh}" fill="#ffe1cf" mask="url(#m)"/>
  <rect x="${sx + 22}" y="${sy + 22}" width="${sw - 44}" height="${sh - 44}" fill="none" stroke="#ad6960" stroke-width="2" stroke-dasharray="7 5"/>
  <text x="${sx + 44}" y="${sy + 100}" font-family="Georgia, serif" font-weight="700" font-size="64" fill="#542430">404</text>
  ${shell}
  <text x="${sx + sw / 2}" y="${sy + sh - 74}" text-anchor="middle" font-family="Courier New, monospace" font-weight="700" font-size="17" fill="#542430">${esc(shellName)}</text>
  <text x="${sx + sw / 2}" y="${sy + sh - 44}" text-anchor="middle" font-family="Courier New, monospace" font-weight="700" font-size="14" letter-spacing="2" fill="#542430">404 · TIDEPOOL FORWARDING OFFICE</text>
</g>
<g transform="translate(470 120) rotate(14)" fill="none" stroke="#542430" stroke-width="3">
  <circle r="74"/><circle r="50"/>
  <text y="-6" text-anchor="middle" font-family="Courier New, monospace" font-weight="700" font-size="17" fill="#542430" stroke="none">${esc(date.split(" ").slice(0, 2).join(" "))}</text>
  <text y="16" text-anchor="middle" font-family="Courier New, monospace" font-weight="700" font-size="17" fill="#542430" stroke="none">${esc(date.split(" ")[2] ?? "")}</text>
  <path d="M-150 -10 q 25 -14 50 0 t 50 0 M-150 12 q 25 -14 50 0 t 50 0 M-150 34 q 25 -14 50 0 t 50 0" stroke-width="2.6"/>
</g>
<text x="620" y="190" font-family="Georgia, serif" font-weight="700" font-size="58" fill="#542430">${headLines(headline).map((l, i) => `<tspan x="620" dy="${i ? 64 : 0}">${esc(l)}</tspan>`).join("")}</text>
<rect x="620" y="285" width="${Math.min(500, 24 + short.length * 15)}" height="44" rx="6" fill="#fff2cf" stroke="#542430" stroke-opacity=".3"/>
<text x="632" y="314" font-family="Courier New, monospace" font-size="24" fill="#542430">${esc(short)}</text>
<text x="620" y="380" font-family="Georgia, serif" font-size="26" fill="#542430"><tspan x="620">A ${esc(shellName)}</tspan><tspan x="620" dy="34">grew from this address.</tspan></text>
<text x="620" y="560" font-family="Courier New, monospace" font-weight="700" font-size="18" letter-spacing="3" fill="#542430">${esc(office.toUpperCase())}</text>
</svg>`;
}

export async function downloadPostcard(svg: string, filename: string) {
  const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
  try {
    const img = new Image();
    img.decoding = "async";
    img.src = url;
    await img.decode();
    const canvas = document.createElement("canvas");
    canvas.width = 1200;
    canvas.height = 630;
    canvas.getContext("2d")!.drawImage(img, 0, 0);
    const png = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/png"));
    triggerDownload(png ? URL.createObjectURL(png) : url, png ? filename : filename.replace(/\.png$/, ".svg"));
  } catch {
    triggerDownload(url, filename.replace(/\.png$/, ".svg"));
  }
}

function triggerDownload(href: string, name: string) {
  const a = document.createElement("a");
  a.href = href;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(href), 4000);
}
