"use client";

import { useEffect, useState } from "react";
import * as sound from "@/lib/sound";
import { load, save } from "@/lib/storage";
import s from "./office.module.css";

// Sound for the real pages: the same corner button as the 404 page.
// Off by default. When switched on, the ghosts burst out with a "wooo" and a
// laugh. If it was already on and you arrived by clicking a link on this site,
// the ghost greets you straight away.
export function PageSound() {
  const [on, setOn] = useState(false);

  useEffect(() => {
    if (!load().sound) return;
    setOn(true);
    // Sound was switched on before: play the Boo sound with the burst, once per
    // page load (first visit or refresh), not on every click between pages.
    // If the browser blocks audio until a click, the first click plays it.
    const greet = () => sound.greetOnce();
    const wake = () => {
      sound.enable();
      // The browser blocked sound on load (it does after a refresh): replay the
      // Boo blast with its sound on this first click instead.
      if (!sound.hasGreeted()) window.dispatchEvent(new Event("ghost-burst"));
      greet();
      window.removeEventListener("pointerdown", wake, true);
      window.removeEventListener("keydown", wake, true);
    };
    if (!sound.hasGreeted()) void sound.tryAutostart().then((ok) => (ok ? greet() : undefined));
    else sound.enable();
    window.addEventListener("pointerdown", wake, { once: true, capture: true });
    window.addEventListener("keydown", wake, { once: true, capture: true });
    return () => {
      window.removeEventListener("pointerdown", wake, true);
      window.removeEventListener("keydown", wake, true);
      sound.stopAmbient();
    };
  }, []);

  const toggle = () => {
    if (sound.isOn()) {
      sound.mute();
      setOn(false);
      save({ sound: false });
      return;
    }
    sound.enable();
    setOn(true);
    save({ sound: true });
    window.dispatchEvent(new Event("ghost-burst"));
    sound.playClip(sound.CLIPS.woo);
    window.setTimeout(() => sound.playClip(sound.CLIPS.laugh, 0.8), 1100);
  };

  return (
    <button type="button" className={`button ${s.soundBtn}`} aria-pressed={on} onClick={toggle}>
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
        <path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" />
        {on ? (
          <path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        ) : (
          <path d="M16 9l5 6M21 9l-5 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        )}
      </svg>
      <span className={s.soundText}>{on ? "Sound: on" : "Sound: off"}</span>
    </button>
  );
}
