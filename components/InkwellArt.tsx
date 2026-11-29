import s from "./office.module.css";

// Inkwell herself: plain SVG, safe on the server. Blink is CSS only.
export function InkwellArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 130 140" className={className ?? s.octoSvg} aria-hidden="true" focusable="false">
      {/* three tentacles: outline stroke under a body-colour stroke */}
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        {["M44 98 C36 112 24 116 22 128 C21 134 30 136 33 130", "M64 102 C64 116 58 124 64 132 C68 137 76 132 72 126", "M84 98 C96 104 104 96 112 84"].map((d, i) => (
          <g key={i}>
            <path d={d} className={s.octoLine} strokeWidth="13" />
            <path d={d} className={s.octoFillStroke} strokeWidth="9" />
          </g>
        ))}
      </g>
      {/* the letter she is holding */}
      <g transform="rotate(-14 114 74)">
        <rect x="100" y="62" width="28" height="19" rx="2" fill="#fff2cf" stroke="#542430" strokeWidth="2" />
        <path d="M100 63 L114 73 L128 63" fill="none" stroke="#542430" strokeWidth="1.8" />
        <rect x="118" y="65" width="7" height="8" fill="#b87579" />
      </g>
      <path d="M112 84 C116 80 116 75 112 72" fill="none" className={s.octoFillStroke} strokeWidth="9" strokeLinecap="round" />
      {/* head */}
      <path d="M22 72 C22 34 106 34 106 72 C106 98 90 106 64 106 C38 106 22 98 22 72Z" className={s.octoBody} strokeWidth="2.4" />
      {/* cheeks */}
      <ellipse cx="38" cy="84" rx="7" ry="4" fill="#b87579" />
      <ellipse cx="90" cy="84" rx="7" ry="4" fill="#b87579" />
      {/* eyes */}
      <g className={s.eyes}>
        <ellipse cx="50" cy="72" rx="9" ry="10.5" fill="#fff2cf" />
        <ellipse cx="78" cy="72" rx="9" ry="10.5" fill="#fff2cf" />
        <circle cx="53" cy="74" r="4.6" fill="#542430" />
        <circle cx="81" cy="74" r="4.6" fill="#542430" />
        <circle cx="55" cy="71.5" r="1.6" fill="#fff2cf" />
        <circle cx="83" cy="71.5" r="1.6" fill="#fff2cf" />
      </g>
      <path d="M60 89 Q65 94 70 89" fill="none" stroke="#fff2cf" strokeWidth="2.4" strokeLinecap="round" />
      {/* postal cap */}
      <g transform="rotate(-9 64 38)">
        <path d="M36 44 C36 22 92 22 92 44 Z" fill="#f5c3b2" stroke="#542430" strokeWidth="2.4" strokeLinejoin="round" />
        <path d="M30 46 C44 40 84 40 100 46 C100 52 30 52 30 46Z" fill="#542430" stroke="#542430" strokeWidth="2" />
        <rect x="36" y="40" width="56" height="5" fill="#b87579" />
        <circle cx="64" cy="31" r="6.5" fill="#fff2cf" stroke="#542430" strokeWidth="2" />
        <path d="M60.5 29 L64 32 L67.5 29 M60.5 29 h7 v5 h-7z" fill="none" stroke="#542430" strokeWidth="1.3" strokeLinejoin="round" />
      </g>
    </svg>
  );
}
