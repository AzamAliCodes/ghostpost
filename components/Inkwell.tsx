"use client";

import { useEffect, useRef, useState } from "react";
import { fnv1a } from "@/lib/hash";
import { routeTitle } from "@/lib/i18n";
import * as sound from "@/lib/sound";
import { useOffice } from "./OfficeContext";
import { InkwellArt } from "./InkwellArt";
import s from "./office.module.css";

// Inkwell, a tiny octopus postmaster: a strawberry-ink blob with a postal cap,
// two eyes and three tentacles. She blinks and leans when she speaks (both off
// in calm tide / reduced motion). Her line depends on the visit count and on
// what the shell whispered.
export function Inkwell() {
  const { t, lang, visit, listen, confident, best } = useOffice();
  const [speaking, setSpeaking] = useState(false);
  const first = useRef(true);
  const place = routeTitle(t, best.href, best.title);

  const greeting = t.inkwell[Math.min(visit, 3) - 1];
  const heard = listen === "heard";
  const key = heard ? `guess:${confident}:${lang}` : `greet:${visit}:${lang}`;

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    setSpeaking(true);
    sound.play("blips", 3 + (fnv1a(key) % 3));
    const id = window.setTimeout(() => setSpeaking(false), 700);
    return () => window.clearTimeout(id);
  }, [key]);

  return (
    <section className={s.inkwell} aria-label="Inkwell, the postmaster" lang={lang}>
      <div className={`${s.octo} ${speaking ? s.lean : ""}`}>
        <InkwellArt />
      </div>
      <div className={s.bubble}>
        <p className={`copy ${s.bubbleText}`}>
          {heard ? (
            confident ? (
              <>
                {t.guessHigh.before}
                <strong>{place}</strong>
                {t.guessHigh.after}
              </>
            ) : (
              t.guessLow
            )
          ) : (
            greeting
          )}
        </p>
        {visit >= 3 && (
          <span className={s.postmaster} aria-label={t.postmasterStamp}>
            <span aria-hidden="true">★</span>
            <span>{t.postmasterStamp}</span>
          </span>
        )}
      </div>
    </section>
  );
}
