"use client";

import { useEffect, useRef, useState } from "react";
import { routeTitle } from "@/lib/i18n";
import * as sound from "@/lib/sound";
import { useOffice } from "./OfficeContext";
import { MovedCrab, TidepoolScene } from "./Tidepool";
import s from "./office.module.css";

const WHISPER_MS = 1300;

// "Hold the shell to your ear": the shell tilts toward a paper ear and the
// whisper drifts out of the spiral as text, then settles on the best guess.
// Works with sound off; the result is announced through aria-live.
export function Listen({ children }: { children: React.ReactNode }) {
  const { t, lang, best, listen, setListen, still } = useOffice();
  const [announce, setAnnounce] = useState("");
  const timers = useRef<number[]>([]);
  const place = routeTitle(t, best.href, best.title);
  const whisper = t.whisper(place);

  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), []);

  const hold = () => {
    timers.current.forEach((id) => window.clearTimeout(id));
    timers.current = [];
    setAnnounce("");
    sound.play("sea");
    if (still()) {
      setListen("heard");
      setAnnounce(t.srWhisper(place));
      return;
    }
    setListen("listening");
    for (let i = 0; i < Math.min(18, whisper.length); i++) {
      timers.current.push(window.setTimeout(() => sound.play("tick"), 200 + i * 55));
    }
    timers.current.push(
      window.setTimeout(() => {
        setListen("heard");
        setAnnounce(t.srWhisper(place));
      }, WHISPER_MS),
    );
  };

  const showing = listen !== "idle";
  const chars = Array.from(whisper);

  return (
    <div className={s.listen} data-listen={listen}>
      <div className={s.stage}>
        <TidepoolScene />
        {children}
        <MovedCrab />
      </div>
      <svg className={s.ear} viewBox="0 0 60 80" aria-hidden="true" focusable="false">
        <path d="M44 62 C44 74 30 78 24 70 C18 62 8 56 8 36 C8 16 22 6 34 6 C48 6 56 18 56 30 C56 42 44 46 44 62Z" fill="#ffe1cf" stroke="#542430" strokeWidth="2.6" strokeLinejoin="round" />
        <path d="M22 36 C22 22 40 18 44 30 C46 38 36 40 34 48" fill="none" stroke="#542430" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
      <div className={s.listenRow}>
        <button type="button" className={`button ${s.listenBtn}`} onClick={hold} aria-describedby={showing ? "whisper" : undefined} lang={lang}>
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
            <path d="M8 18c0 2 2 3 4 2s2-3 3-5 4-3 4-7a6 6 0 0 0-12 0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            <path d="M10 8a2.5 2.5 0 0 1 5 .5c0 1.5-2 2-2 4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
          {listen === "idle" ? t.listen : t.listenAgain}
        </button>
      </div>
      {showing && (
        <p id="whisper" className={`note ${s.whisper}`} lang={lang} aria-hidden={listen === "listening" || undefined}>
          {listen === "listening"
            ? chars.map((c, i) => (
                <span
                  key={i}
                  className={s.drift}
                  style={
                    {
                      "--dx": `${((i * 37) % 13) * 9 - 54}px`,
                      "--dy": `${-70 - ((i * 23) % 9) * 14}px`,
                      "--r": `${((i * 53) % 9) * 12 - 48}deg`,
                      animationDelay: `${Math.round((i / chars.length) * 900)}ms`,
                    } as React.CSSProperties
                  }
                >
                  {c}
                </span>
              ))
            : whisper}
        </p>
      )}
      <p className={s.srOnly} aria-live="polite">
        {announce}
      </p>
    </div>
  );
}
