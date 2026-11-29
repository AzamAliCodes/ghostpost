"use client";

import { downloadPostcard, postcardSvg } from "@/lib/postcard";
import { toAddress } from "@/lib/address";
import { localPostmark } from "@/lib/dates";
import * as sound from "@/lib/sound";
import { useOffice } from "./OfficeContext";
import s from "./office.module.css";

// One button: save this page's postmarked stamp (with its ghost) as a PNG.
export function SaveStamp({ ghostSrc }: { date?: string; ghostSrc: string }) {
  const { path, lang } = useOffice();

  const save = async () => {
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
      postcardSvg({ ghost, path, address: toAddress(path), date: localPostmark(), headline: "This page left a ghost behind.", office: "Ghost Post Office" }),
      `return-to-sender-${slug}.png`,
    );
  };

  const label = lang === "hi" ? "सेव" : "Save";
  return (
    <button type="button" className={`button ${s.saveBtn}`} onClick={() => void save()} aria-label="Save my stamp as a picture" lang={lang}>
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
        {/* a memory card */}
        <path d="M7 3h8l4 4v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
        <path d="M9 3v4M11.5 3v4M14 3v4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        <rect x="9" y="12" width="7" height="5" rx="0.8" fill="currentColor" />
      </svg>
      {label}
    </button>
  );
}
