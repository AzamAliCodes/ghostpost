import { fnv1a, seeded } from "./hash";

// Grows a hermit-crab shell from a path. Same path, same shell.
// A hash of the path seeds mulberry32, which picks the whorl count, taper
// (spiral tightness), pattern, tilt, size, two palette colours and a name.
// Output is plain numbers and strings; components/Shell.tsx turns it into SVG.

export const PALETTE = {
  paper: "#fff2cf",
  counter: "#f5c3b2",
  ink: "#542430",
  wax: "#b87579",
} as const;

export type Pattern = "dots" | "stripes" | "speckles";
export type Mark = { d: string } | { cx: number; cy: number; r: number };
export type Whorl = { cx: number; cy: number; rx: number; ry: number; marks: Mark[] };

export type ShellSpec = {
  name: string;
  /** Stamp serial number, also from the hash. */
  serial: string;
  pattern: Pattern;
  whorlCount: number;
  base: string;
  accent: string;
  /** Apex point path, drawn first so the top whorl covers its base. */
  apex: string;
  /** Top (smallest) first, body whorl last. */
  whorls: Whorl[];
  aperture: { cx: number; cy: number; rx: number; ry: number; rot: number };
  /** Group transform that centres, scales and tilts the shell in a -100..100 box. */
  transform: string;
  /** Stroke width in the shell's own units (keeps ~2.4 on screen units). */
  stroke: number;
};

const ADJECTIVES: Record<Pattern, readonly string[]> = {
  dots: ["Dotted", "Freckled", "Pin-pricked", "Buttoned"],
  stripes: ["Banded", "Ribboned", "Pinstriped", "Ruled"],
  speckles: ["Speckled", "Peppered", "Sugar-dusted", "Flecked"],
};
const NOUNS = [
  "Crumpet", "Thimble", "Teacup", "Bonnet", "Lantern", "Pincushion", "Inkpot",
  "Doorknob", "Whistle", "Mitten", "Pebble", "Trumpet", "Bell", "Spool",
] as const;

const r1 = (n: number) => Math.round(n * 10) / 10;

/** Normalise so "/Blog/Old-Post/" and "/blog/old-post" grow the same shell. */
export function normalisePath(path: string): string {
  return (path || "/").toLowerCase().split(/[?#]/)[0].replace(/\/+$/, "") || "/";
}

// Spiral bands following each whorl's curve: [offset, height] in whorl units.
const BANDS: readonly [number, number][] = [[-0.55, 0.4], [-0.15, 0.48], [0.25, 0.5]];

function bandArc(w: { cx: number; cy: number; rx: number; ry: number }, o: number, g: number) {
  const f = Math.sqrt(1 - o * o) * 0.97;
  const y = w.cy + w.ry * o;
  return { x1: w.cx - w.rx * f, x2: w.cx + w.rx * f, y, arx: w.rx * f, ary: w.ry * g };
}

export function growShell(path: string): ShellSpec {
  const norm = normalisePath(path);
  const rng = seeded(norm);
  const serial = String((fnv1a(norm + "#serial") % 90000) + 10000);

  const whorlCount = rng.int(2, 5);
  const taper = rng.range(0.6, 0.78);
  const bodyRx = rng.range(46, 58);
  const bodyRy = bodyRx * rng.range(0.78, 0.92);
  const squat = rng.range(0.5, 0.66);
  const lean = rng.range(-1, 1);
  const tilt = rng.range(-22, 22);
  const size = rng.range(0.86, 1);
  const pattern = rng.pick<Pattern>(["dots", "stripes", "speckles"]);
  const base = rng.pick([PALETTE.counter, PALETTE.paper, PALETTE.wax]);
  const accent = base === PALETTE.wax ? rng.pick([PALETTE.ink, PALETTE.paper]) : rng.pick([PALETTE.ink, PALETTE.wax]);
  const name = `${rng.pick(ADJECTIVES[pattern])} ${rng.pick(NOUNS)} Shell`;

  // Body whorl at the origin, spire whorls stacked upward, each smaller.
  const shapes: { cx: number; cy: number; rx: number; ry: number }[] = [{ cx: 0, cy: 0, rx: bodyRx, ry: bodyRy }];
  for (let i = 1; i <= whorlCount; i++) {
    const prev = shapes[i - 1];
    const rx = bodyRx * Math.pow(taper, i);
    const ry = rx * squat;
    shapes.push({ cx: prev.cx - prev.rx * 0.07 * lean, cy: prev.cy - (prev.ry * 0.62 + ry * 0.5), rx, ry });
  }
  const top = shapes[shapes.length - 1];
  const tipY = top.cy - top.ry - top.rx * 0.75;

  // Fit: centre the bounding box, scale it to ~160 of the 200-unit box.
  const minX = Math.min(...shapes.map((s) => s.cx - s.rx));
  const maxX = Math.max(...shapes.map((s) => s.cx + s.rx));
  const minY = tipY;
  const maxY = bodyRy;
  const k = (160 / Math.max(maxY - minY, (maxX - minX) * 1.05)) * size;
  const midX = (minX + maxX) / 2;
  const midY = (minY + maxY) / 2;
  const stroke = 2.4 / k;

  const marks = (w: (typeof shapes)[number], isBody: boolean): Mark[] => {
    const out: Mark[] = [];
    if (pattern === "stripes") {
      for (const [o, g] of BANDS) {
        const a = bandArc(w, o, g);
        out.push({ d: `M${r1(a.x1)} ${r1(a.y)}A${r1(a.arx)} ${r1(a.ary)} 0 0 0 ${r1(a.x2)} ${r1(a.y)}` });
      }
    } else if (pattern === "dots") {
      const dotR = Math.max(1.4 / k, w.rx * 0.055);
      for (const [o, g] of BANDS) {
        const a = bandArc(w, o, g);
        const steps = Math.max(3, Math.round(w.rx / 7));
        for (let s = 1; s < steps; s++) {
          const t = Math.PI * (s / steps);
          out.push({ cx: r1(w.cx - a.arx * Math.cos(t)), cy: r1(a.y + a.ary * Math.sin(t)), r: r1(dotR) });
        }
      }
    } else {
      const count = Math.round(w.rx * (isBody ? 0.5 : 0.4));
      for (let s = 0; s < count; s++) {
        const dx = rng.range(-0.85, 0.85);
        const dy = rng.range(-0.9, isBody ? 0.85 : 0.1);
        if (dx * dx + dy * dy > 0.78) continue;
        out.push({ cx: r1(w.cx + dx * w.rx), cy: r1(w.cy + dy * w.ry), r: r1(rng.range(0.9, 2.2) / Math.min(k, 1.4)) });
      }
    }
    return out;
  };

  const whorls: Whorl[] = shapes
    .map((s, i) => ({ ...s, cx: r1(s.cx), cy: r1(s.cy), rx: r1(s.rx), ry: r1(s.ry), marks: marks(s, i === 0) }))
    .reverse();

  const apex = `M${r1(top.cx - top.rx * 0.5)} ${r1(top.cy - top.ry * 0.5)}L${r1(top.cx + lean * 2)} ${r1(tipY)}L${r1(top.cx + top.rx * 0.5)} ${r1(top.cy - top.ry * 0.5)}Z`;

  return {
    name,
    serial,
    pattern,
    whorlCount,
    base,
    accent,
    apex,
    whorls,
    aperture: { cx: r1(bodyRx * 0.28), cy: r1(bodyRy * 0.2), rx: r1(bodyRx * 0.34), ry: r1(bodyRy * 0.5), rot: -18 },
    transform: `rotate(${r1(tilt)}) scale(${(Math.round(k * 1000) / 1000).toString()}) translate(${r1(-midX)} ${r1(-midY)})`,
    stroke: Math.round(stroke * 100) / 100,
  };
}
