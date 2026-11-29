import { PALETTE, type ShellSpec } from "@/lib/shell";

type Props = {
  spec: ShellSpec;
  /** A real page lives here: a hermit crab peeks out. */
  occupied?: boolean;
  /** Accessible name. Without it the SVG is decorative. */
  title?: string;
  className?: string;
  /** Fixed pixel size (used by the Open Graph image renderer). */
  size?: number;
};

// Pure SVG from a ShellSpec. Safe to render on the server (no hooks).
export function Shell({ spec, occupied = false, title, className, size }: Props) {
  const { stroke: sw, aperture: ap } = spec;
  const u = sw / 2.4; // one screen unit in shell units
  const a11y = title ? { role: "img" as const, "aria-label": title } : { "aria-hidden": true as const };

  return (
    <svg viewBox="-100 -100 200 200" className={className} width={size} height={size} focusable="false" {...a11y}>
      <g transform={spec.transform} strokeLinejoin="round" strokeLinecap="round">
        <path d={spec.apex} fill={spec.base} stroke={PALETTE.ink} strokeWidth={sw} />
        {spec.whorls.map((w, i) => (
          <g key={i}>
            <ellipse cx={w.cx} cy={w.cy} rx={w.rx} ry={w.ry} fill={spec.base} stroke={PALETTE.ink} strokeWidth={sw} />
            {w.marks.map((m, j) =>
              "d" in m ? (
                <path key={j} d={m.d} fill="none" stroke={spec.accent} strokeWidth={sw * 1.2} />
              ) : (
                <circle key={j} cx={m.cx} cy={m.cy} r={m.r} fill={spec.accent} />
              ),
            )}
          </g>
        ))}
        <g transform={`rotate(${ap.rot} ${ap.cx} ${ap.cy})`}>
          <ellipse cx={ap.cx} cy={ap.cy} rx={ap.rx} ry={ap.ry} fill={PALETTE.ink} stroke={PALETTE.ink} strokeWidth={sw} />
          <path
            d={`M${ap.cx - ap.rx * 0.55} ${ap.cy - ap.ry * 0.62}A${ap.rx * 0.8} ${ap.ry * 0.85} 0 0 0 ${ap.cx - ap.rx * 0.45} ${ap.cy + ap.ry * 0.7}`}
            fill="none"
            stroke={PALETTE.paper}
            strokeWidth={sw * 0.8}
          />
          {occupied && (
            <g>
              {/* two eye stalks and a claw: someone lives here */}
              <path
                d={`M${ap.cx - ap.rx * 0.15} ${ap.cy - ap.ry * 0.3}l${-5 * u} ${-24 * u}M${ap.cx + ap.rx * 0.3} ${ap.cy - ap.ry * 0.25}l${3 * u} ${-24 * u}`}
                stroke={PALETTE.ink}
                strokeWidth={sw * 1.1}
              />
              <circle cx={ap.cx - ap.rx * 0.15 - 5 * u} cy={ap.cy - ap.ry * 0.3 - 26 * u} r={5.5 * u} fill={PALETTE.paper} stroke={PALETTE.ink} strokeWidth={sw} />
              <circle cx={ap.cx + ap.rx * 0.3 + 3 * u} cy={ap.cy - ap.ry * 0.25 - 26 * u} r={5.5 * u} fill={PALETTE.paper} stroke={PALETTE.ink} strokeWidth={sw} />
              <circle cx={ap.cx - ap.rx * 0.15 - 4 * u} cy={ap.cy - ap.ry * 0.3 - 25 * u} r={2.4 * u} fill={PALETTE.ink} />
              <circle cx={ap.cx + ap.rx * 0.3 + 4 * u} cy={ap.cy - ap.ry * 0.25 - 25 * u} r={2.4 * u} fill={PALETTE.ink} />
              <path
                d={`M${ap.cx + ap.rx * 0.2} ${ap.cy + ap.ry * 0.55}a${10 * u} ${9 * u} 0 1 0 ${16 * u} ${-8 * u}l${-7 * u} ${3 * u}z`}
                fill={PALETTE.wax}
                stroke={PALETTE.ink}
                strokeWidth={sw}
              />
            </g>
          )}
        </g>
      </g>
    </svg>
  );
}
