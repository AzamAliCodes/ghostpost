import s from "./site.module.css";

// A small postage stamp that shows the page's real HTTP status code.
export function StatusStamp({ code, label }: { code: number; label: string }) {
  return (
    <span className={s.statusStamp} title={`HTTP ${code} ${label}`}>
      <span className={s.statusCode}>{code}</span>
      <span className={s.statusLabel}>{label}</span>
    </span>
  );
}
