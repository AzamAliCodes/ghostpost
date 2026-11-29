"use client";

import { useRef, useState } from "react";
import { postcardSvg, renderPostcard } from "@/lib/postcard";
import { toAddress } from "@/lib/address";
import { localPostmark } from "@/lib/dates";
import * as sound from "@/lib/sound";
import { useOffice } from "./OfficeContext";
import s from "./office.module.css";

// Save: makes a postcard of this page's stamp (its code, ghost and postmark)
// and shows it in a pop-up first. The visitor downloads it from there.
export function SaveStamp({
  ghostSrc,
  code = 404,
  headline = "This page left a ghost behind.",
}: {
  ghostSrc: string;
  code?: number;
  headline?: string;
}) {
  const { path, lang } = useOffice();
  const dlg = useRef<HTMLDialogElement>(null);
  const [card, setCard] = useState<{ url: string; name: string } | null>(null);

  const open = async () => {
    sound.play("rustle");
    dlg.current?.showModal();
    if (card) return;
    const slug = path.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "").slice(0, 40) || "lost";
    // The ghost goes into the SVG as a data URL: an SVG drawn to a canvas can't fetch files.
    const blob = await (await fetch(ghostSrc)).blob();
    const ghost = await new Promise<string>((done) => {
      const r = new FileReader();
      r.onload = () => done(String(r.result));
      r.readAsDataURL(blob);
    });
    const svg = postcardSvg({ ghost, path, address: code === 404 ? toAddress(path) : `the ${code} desk, Ghost Post Office`, date: localPostmark(), headline, office: "Ghost Post Office", code });
    const { url, ext } = await renderPostcard(svg);
    setCard({ url, name: `ghost-post-${code}-${slug}.${ext}` });
  };

  const hi = lang === "hi";
  return (
    <>
      <button type="button" className={`button ${s.saveBtn}`} onClick={() => void open()} aria-label="Save my stamp as a picture" lang={lang}>
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
          {/* a memory card */}
          <path d="M7 3h8l4 4v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
          <path d="M9 3v4M11.5 3v4M14 3v4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          <rect x="9" y="12" width="7" height="5" rx="0.8" fill="currentColor" />
        </svg>
        {hi ? "सेव" : "Save"}
      </button>
      <dialog
        ref={dlg}
        className={s.saveDialog}
        aria-labelledby="save-title"
        lang={lang}
        onClick={(e) => {
          if (e.target === dlg.current) {
            sound.play("flip");
            dlg.current?.close(); // click outside the card closes it
          }
        }}
      >
        <div className={s.saveInner}>
          <h2 id="save-title" className="headline">{hi ? "आपकी टिकट" : "Your stamp"}</h2>
          <div className={s.savePreview}>
            {card ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={card.url} width={1200} height={630} alt={`A postcard of the ${code} stamp for ${path}, with its ghost and postmark`} />
            ) : (
              <p className="copy">{hi ? "बन रही है…" : "Making your postcard…"}</p>
            )}
          </div>
          <div className={s.saveActions}>
            <a
              className={`button ${s.homeLink}`}
              href={card?.url}
              download={card?.name}
              aria-disabled={!card || undefined}
              onClick={(e) => {
                if (!card) e.preventDefault();
                else sound.play("stamp");
              }}
            >
              {hi ? "डाउनलोड करें" : "Download"}
            </a>
            <button type="button" className="button" onClick={() => { sound.play("flip"); dlg.current?.close(); }} autoFocus>
              {hi ? "बंद करें" : "Close"}
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
