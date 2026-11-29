"use client";

import { useEffect, useRef, useState } from "react";
import { localPostmark } from "@/lib/dates";
import { introDone, introShowing } from "@/lib/intro";
import * as sound from "@/lib/sound";
import s from "./office.module.css";

// Status-code pages open with their stamp, big, on the peach background, and
// the round postmark slams onto it. It holds for a second, then floats up and
// fades to show the page. All CSS (so it always clears, even without
// JavaScript); JavaScript only removes the layer afterwards. Skipped with
// reduced motion.
export function CodeIntro({ code, label }: { code: number; label: string }) {
  const [gone, setGone] = useState(false);
  const [date, setDate] = useState("");
  const layer = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setDate(localPostmark());
    introShowing(); // the Boo (blast + sound) waits for this intro to go
    let cancelled = false;
    const finish = () => {
      if (cancelled) return;
      introDone();
      setGone(true);
    };
    // Follow the real CSS fade, so the Boo starts the moment the stamp is gone
    // (however late the page's JavaScript woke up). No fade running (reduced
    // motion, or it already ended): done now.
    const fade = layer.current
      ?.getAnimations()
      .find((a) => String((a as CSSAnimation).animationName ?? "").includes("introOut"));
    // The Boo doesn't wait for the very end: it bursts out while the stamp is
    // still floating away, so the two run into each other.
    let early = 0;
    if (fade) {
      const end = Number(fade.effect?.getComputedTiming().endTime ?? 0);
      const at = Number(fade.currentTime ?? end);
      early = window.setTimeout(() => !cancelled && introDone(), Math.max(0, end - at - 450));
      void fade.finished.then(finish, finish);
    } else finish();
    const safety = window.setTimeout(finish, 4000);
    return () => {
      cancelled = true;
      window.clearTimeout(safety);
      window.clearTimeout(early);
    };
  }, []);

  if (gone) return null;
  return (
    <div
      ref={layer}
      className={s.codeIntro}
      aria-hidden="true"
      onAnimationStart={(e) => {
        const n = e.animationName;
        if (n.includes("slam")) sound.playNow(e.target === e.currentTarget ? "flip" : (e.target as Element).tagName === "svg" ? "postmark" : "stamp");
        else if (n.includes("introOut")) sound.playNow("flip");
      }}
    >
      {/* the stamp and its postmark, on peach, like the 404 page's stamp */}
      <div className={s.codeIntroStamps}>
        <div className={s.codeIntroStamp}>
          <span className={s.codeIntroCode}>{code}</span>
          <span className={s.codeIntroLabel}>{label}</span>
        </div>
        <svg className={s.codeIntroMark} viewBox="0 0 140 140" focusable="false">
          <g fill="none" stroke="currentColor" strokeWidth="2.6">
            <circle cx="70" cy="70" r="62" />
            <circle cx="70" cy="70" r="44" />
          </g>
          <text x="70" y="74" textAnchor="middle" fill="currentColor" fontFamily="Georgia, serif" fontWeight="700" fontSize="30">
            {code}
          </text>
          {date && (
            <text x="70" y="94" textAnchor="middle" fill="currentColor" fontFamily="ui-monospace, 'Courier New', monospace" fontWeight="600" fontSize="12">
              {date}
            </text>
          )}
        </svg>
      </div>
    </div>
  );
}
