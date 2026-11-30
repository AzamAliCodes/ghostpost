"use client";

import { useEffect, useRef, useState } from "react";
import { localPostmark } from "@/lib/dates";
import { introDone, introShowing } from "@/lib/intro";
import * as sound from "@/lib/sound";
import { en } from "@/lib/i18n";
import { shorten } from "@/lib/address";
import s from "./office.module.css";

// System fonts only: the intro plays while the page may still be loading, so a
// web font arriving mid-animation must not make its text jump.
const MONO = { fontFamily: "ui-monospace, 'Cascadia Mono', Consolas, 'Courier New', monospace" };

// Writes the visitor's own date into the postmark while the HTML is still being
// read, before anything is drawn, so the date never pops in mid-animation
// (even on a slow connection, long before the page's JavaScript arrives).
const DATE_NOW = `(function(){try{var d=new Intl.DateTimeFormat("en-GB",{day:"2-digit",month:"short",year:"numeric"}).format(new Date()).toUpperCase().replace("SEPT","SEP");var l=document.querySelectorAll("[data-intro-date]");for(var i=0;i<l.length;i++)l[i].textContent=(l[i].getAttribute("data-prefix")||"")+d}catch(e){}})()`;

// Status-code pages open with their stamp, big, on the peach background, and
// the round postmark slams onto it. It holds for a second, then floats up and
// fades to show the page. All CSS (so it always clears, even without
// JavaScript); JavaScript only removes the layer afterwards. Skipped with
// reduced motion.
export function CodeIntro({ code, label, path, serverDate }: { code: number; label: string; path?: string; serverDate: string }) {
  const [gone, setGone] = useState(false);
  const [date, setDate] = useState(serverDate);
  const ringPrefix = en.postmark(shorten(path ?? "/" + code, 20), "");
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
        {/* the same postmark as on the page: RETURNED · path · date round the ring, the code in the middle */}
        <svg className={s.codeIntroMark} viewBox="0 0 140 140" focusable="false">
          <defs>
            <path id="intro-ring" d="M70 70m-51 0a51 51 0 1 1 102 0a51 51 0 1 1 -102 0" />
          </defs>
          <g fill="none" stroke="currentColor" strokeWidth="2.2">
            <circle cx="70" cy="70" r="62" />
            <circle cx="70" cy="70" r="40" />
          </g>
          <text fill="currentColor" style={MONO} fontWeight="600" fontSize="9.5" letterSpacing="0.5">
            <textPath href="#intro-ring" startOffset="50%" textAnchor="middle" data-intro-date="" data-prefix={ringPrefix} suppressHydrationWarning>
              {ringPrefix + date}
            </textPath>
          </text>
          <text x="70" y="70" textAnchor="middle" fill="currentColor" fontFamily="Georgia, serif" fontWeight="700" fontSize="24">
            {code}
          </text>
          <text x="70" y="86" textAnchor="middle" fill="currentColor" style={MONO} fontWeight="600" fontSize="10.5" data-intro-date="" suppressHydrationWarning>
            {date}
          </text>
        </svg>
        <script dangerouslySetInnerHTML={{ __html: DATE_NOW }} />
      </div>
    </div>
  );
}
