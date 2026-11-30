"use client";

import { useEffect, useRef, useState } from "react";
import * as sound from "@/lib/sound";
import { booThisLoad } from "@/lib/intro";
import { load, save } from "@/lib/storage";
import s from "./office.module.css";

// Sound for the real pages: the same corner button as the 404 page.
// Off by default. When switched on, the ghosts burst out with a "wooo" and a
// laugh. If it was already on and you arrived by clicking a link on this site,
// the ghost greets you straight away.
export function PageSound() {
  const [on, setOn] = useState(false);
  const onRef = useRef(false);

  useEffect(() => {
    // Sound is on by default (silent until the first click); muting is remembered.
    const pref = load().sound;
    if (pref === false) return;
    sound.want(["flip", "tap"], booThisLoad());
    setOn(true);
    onRef.current = true;
    // Play the Boo sound once per page load, not on every click between pages.
    const greet = () => sound.greetOnce();
    const wake = (e: Event) => {
      // A click on the sound button itself means "mute", not "play".
      if ((e.target as Element | null)?.closest?.("[data-sound-toggle]")) return;
      window.removeEventListener("pointerdown", wake, true);
      window.removeEventListener("keydown", wake, true);
      if (!onRef.current) return;
      sound.enable();
      // A first click on a control (a stamp, a link) just switches sound on: no Boo.
      if ((e.target as Element | null)?.closest?.("button, a, input, select, textarea, [role=button], [role=radio], [data-cubby], dialog")) return;
      // Sound could not start on load: replay the Boo blast with its sound now.
      if (!sound.hasGreeted() && booThisLoad()) window.dispatchEvent(new Event("ghost-burst"));
      greet();
    };
    // Sound is on unless muted: start right away where the browser allows it.
    if (!sound.hasGreeted()) void sound.tryAutostart().then((ok) => (ok ? sound.greetOnce(true) : undefined));
    window.addEventListener("pointerdown", wake, true);
    window.addEventListener("keydown", wake, true);
    return () => {
      window.removeEventListener("pointerdown", wake, true);
      window.removeEventListener("keydown", wake, true);
      sound.stopAmbient();
    };
  }, []);

  const toggle = () => {
    // "On" but not heard yet: this click starts the sound instead of muting it.
    if (onRef.current && !sound.isPlaying()) {
      sound.enable();
      sound.play("tap");
      return;
    }
    if (onRef.current) {
      onRef.current = false;
      sound.mute();
      setOn(false);
      save({ sound: false });
      return;
    }
    onRef.current = true;
    sound.enable();
    setOn(true);
    save({ sound: true });
    // just switches sound on (the Boo only comes on load, never from this button)
    sound.play("tap");
  };

  return (
    <button type="button" data-sound-toggle className={`button ${s.soundBtn}`} aria-pressed={on} onClick={toggle} aria-label={on ? "Sound: on" : "Sound: off"} title={on ? "Sound: on" : "Sound: off"}>
      <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
        <path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" />
        {on ? (
          <path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        ) : (
          <path d="M16 9l5 6M21 9l-5 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        )}
      </svg>
    </button>
  );
}
