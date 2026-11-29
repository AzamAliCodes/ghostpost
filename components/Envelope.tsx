import { en } from "@/lib/i18n";
import { toAddress } from "@/lib/address";
import s from "./office.module.css";

// The letter: the lost path pencilled as a street address. Text only.
export function Envelope({ path }: { path: string }) {
  return (
    <div className={s.letter}>
      <span className={s.miniStamp} aria-hidden="true">404</span>
      <span className={`eyebrow ${s.letterTo}`}>{en.envelopeTo}</span>
      <span className={s.letterAddr}>{toAddress(path)}</span>
      <span className={s.letterPath}>{path}</span>
      <span className={s.letterFrom}>{en.envelopeFrom}</span>
      <svg className={s.letterMark} viewBox="0 0 120 60" aria-hidden="true">
        <rect x="4" y="8" width="112" height="44" rx="6" fill="none" stroke="#542430" strokeWidth="3" />
        <text x="60" y="37" textAnchor="middle" fill="#542430" fontFamily="Georgia, serif" fontWeight="700" fontSize="20">DELIVERED</text>
      </svg>
    </div>
  );
}
