"use client";

import { forwardRef, useImperativeHandle, useMemo, useRef } from "react";
import { growShell } from "@/lib/shell";
import * as sound from "@/lib/sound";
import { useOffice } from "./OfficeContext";
import { Shell } from "./Shell";
import s from "./office.module.css";

export type AlbumHandle = { open: () => void };

// Every wrong turn this visitor has taken becomes a stamp, kept in this browser.
// A native modal <dialog>: focus stays inside, Escape closes it.
export const StampAlbum = forwardRef<AlbumHandle, { returnFocus: () => void }>(function StampAlbum({ returnFocus }, ref) {
  const { t, lang, stamps, visit } = useOffice();
  const dlg = useRef<HTMLDialogElement>(null);

  useImperativeHandle(ref, () => ({
    open: () => {
      dlg.current?.showModal();
      sound.play("page");
    },
  }));

  const grown = useMemo(() => stamps.map((st) => ({ ...st, spec: growShell(st.path) })), [stamps]);

  return (
    <dialog
      ref={dlg}
      className={s.album}
      aria-labelledby="album-title"
      lang={lang}
      onClose={() => {
        sound.play("page");
        returnFocus();
      }}
      onClick={(e) => {
        if (e.target === dlg.current) dlg.current?.close(); // click on the backdrop
      }}
    >
      <div className={s.albumInner}>
        <div className={s.albumHead}>
          <h2 id="album-title" className="headline">{t.album}</h2>
          <button type="button" className="button" onClick={() => dlg.current?.close()} autoFocus>
            {t.albumClose}
          </button>
        </div>
        {grown.length === 0 && visit < 3 ? (
          <p className="copy">{t.albumEmpty}</p>
        ) : (
          <ul className={s.albumGrid}>
            {visit >= 3 && (
              <li className={`${s.miniStampCard} ${s.postmasterCard}`}>
                <span className={s.miniDenom}>★</span>
                <span className={s.miniPath}>{t.postmasterStamp}</span>
              </li>
            )}
            {grown.map((st) => (
              <li key={st.path} className={s.miniStampCard}>
                <span className={s.miniDenom} aria-hidden="true">404</span>
                <Shell spec={st.spec} className={s.miniShell} title={st.spec.name} />
                <span className={s.miniPath} lang="en">{st.path}</span>
                <span className={s.miniDate} lang="en">{st.at}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </dialog>
  );
});
