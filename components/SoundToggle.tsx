"use client";

import { useOffice } from "./OfficeContext";
import s from "./office.module.css";

// Always visible top-right. Sound starts off; the first click creates the
// audio context and rings the counter bell.
export function SoundToggle() {
  const { t, lang, soundOn, toggleSound } = useOffice();
  return (
    <button type="button" data-sound-toggle className={`button ${s.soundBtn}`} aria-pressed={soundOn} onClick={toggleSound} lang={lang} aria-label={soundOn ? t.soundOn : t.soundOff} title={soundOn ? t.soundOn : t.soundOff}>
      <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
        <path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" />
        {soundOn ? (
          <path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        ) : (
          <path d="M16 9l5 6M21 9l-5 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        )}
      </svg>
    </button>
  );
}
