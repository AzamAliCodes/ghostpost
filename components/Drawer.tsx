"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { LANGS } from "@/lib/i18n";
import { downloadPostcard, postcardSvg } from "@/lib/postcard";
import { toAddress } from "@/lib/address";
import * as sound from "@/lib/sound";
import { useOffice } from "./OfficeContext";
import { StampAlbum, type AlbumHandle } from "./StampAlbum";
import s from "./office.module.css";

// One disclosure button holds every extra: stamp album, language, sound,
// calm tide and the postcard.
export function Drawer({ date, ghostSrc }: { date: string; ghostSrc: string }) {
  const { t, lang, setLang, soundOn, toggleSound, calm, setCalm, stamps, path, visit } = useOffice();
  const [open, setOpen] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const album = useRef<AlbumHandle>(null);

  const toggle = () => {
    setOpen((o) => !o);
    sound.play("drawer");
  };

  useEffect(() => {
    if (open) panel.current?.querySelector<HTMLElement>("button, input")?.focus();
  }, [open]);

  // Escape closes the drawer when focus is inside it.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented || document.querySelector("dialog[open]")) return;
      if (!panel.current?.contains(document.activeElement)) return;
      e.preventDefault();
      setOpen(false);
      sound.play("drawer");
      btn.current?.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);



  const savePostcard = async () => {
    sound.play("tap");
    const slug = path.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "").slice(0, 40) || "lost";
    // The ghost goes into the SVG as a data URL: an SVG drawn to a canvas can't fetch files.
    const blob = await (await fetch(ghostSrc)).blob();
    const ghost = await new Promise<string>((done) => {
      const r = new FileReader();
      r.onload = () => done(String(r.result));
      r.readAsDataURL(blob);
    });
    await downloadPostcard(
      postcardSvg({ ghost, path, address: toAddress(path), date, headline: "This page left a ghost behind.", office: "Ghost Post Office" }),
      `return-to-sender-${slug}.png`,
    );
  };

  const count = stamps.length + (visit >= 3 ? 1 : 0);

  return (
    <div className={s.drawerWrap} lang={lang}>
      <button
        ref={btn}
        type="button"
        className={`button ${s.drawerBtn}`}
        aria-expanded={open}
        aria-controls="counter-drawer"
        onClick={toggle}
      >
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
          <rect x="3" y="5" width="18" height="14" rx="1.5" fill="none" stroke="currentColor" strokeWidth="2" />
          <path d="M3 11h18M10 15h4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
        {t.drawer}
        <span aria-hidden="true" className={s.chev}>{open ? "▴" : "▾"}</span>
      </button>

      <div id="counter-drawer" ref={panel} className={s.drawer} hidden={!open}>
        <div className={s.drawerGrid}>
          <div className={s.drawerItem}>
            <button type="button" className="button" onClick={() => album.current?.open()}>
              {t.album} <span className="pill">{count}</span>
            </button>
          </div>

          <fieldset className={s.drawerItem}>
            <legend className="tag">{t.language}</legend>
            <div className={s.langs}>
              {LANGS.map((l) => (
                <label key={l.code} className={s.tile} lang={l.code}>
                  <input type="radio" name="lang" checked={lang === l.code} onChange={() => setLang(l.code)} />
                  <span>{l.label}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className={s.drawerItem}>
            <button type="button" className="button" aria-pressed={soundOn} onClick={toggleSound}>
              {soundOn ? t.soundOn : t.soundOff}
            </button>
            <label className={s.tile}>
              <input type="checkbox" checked={calm} onChange={(e) => setCalm(e.target.checked)} />
              <span>{t.calmTide}</span>
            </label>
          </div>

          <div className={s.drawerItem}>
            <button type="button" className="button" onClick={() => void savePostcard()}>
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
                <path d="M12 4v11m-5-5 5 5 5-5M5 20h14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              {t.postcard}
            </button>
          </div>

        </div>
      </div>

      <StampAlbum ref={album} returnFocus={() => btn.current?.focus()} />
    </div>
  );
}
