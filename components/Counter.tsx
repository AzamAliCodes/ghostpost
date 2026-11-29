"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { fnv1a } from "@/lib/hash";
import { routeTitle } from "@/lib/i18n";
import type { Ghost } from "@/lib/ghosts";
import * as sound from "@/lib/sound";
import { useOffice } from "./OfficeContext";
import s from "./office.module.css";

export type Destination = { href: string; title: string };

const LIGHT_MS = 1300;
const FLY_MS = 650;
const DRAG_START = 6;

// The counter: the page's ghost (left behind at the old address) and a letter
// rack with three labelled cubbies, best guess first.
// - Ask the ghost: it reads out what this code means (typed into its bubble) and the Home cubby lights up.
// - Send the ghost home: drag it into a cubby, or arrows + Enter, or the button.
// Before hydration (and with JS off) every cubby is a plain link.
export function Counter({
  destinations,
  ghost: art,
  extra,
  greeting: greetingEn,
  greetingHi,
  details,
  detailsHi,
  code,
}: {
  destinations: Destination[];
  ghost: Ghost;
  extra?: React.ReactNode;
  /** Replaces the visit-based greeting (used on the status-code pages). */
  greeting?: string;
  greetingHi?: string;
  /** On status-code pages, Ask the ghost explains the code instead of guessing a room. */
  details?: string;
  /** The same, in Hindi. */
  detailsHi?: string;
  /** The status code (shown in the hint to ask the ghost). */
  code?: number;
}) {
  const router = useRouter();
  const { t, lang, path, best, visit, listen, setListen, still, soundOn } = useOffice();
  const [mounted, setMounted] = useState(false);
  const [selected, setSelected] = useState(0);
  const [target, setTarget] = useState<number | null>(null);
  const [flight, setFlight] = useState<{ x: number; y: number } | null>(null);
  const [drag, setDrag] = useState<{ x: number; y: number } | null>(null);
  const [over, setOver] = useState<number | null>(null);
  const [giggle, setGiggle] = useState(0);
  const [lightMsg, setLightMsg] = useState("");
  const [announce, setAnnounce] = useState("");
  const [typed, setTyped] = useState(0); // words of the answer shown so far
  const [talking, setTalking] = useState(false);
  const [asked, setAsked] = useState(false); // the Ask button glows until it's clicked once
  const voice = useRef<HTMLAudioElement | null>(null);
  const ghost = useRef<HTMLDivElement>(null);
  const rack = useRef<HTMLDivElement>(null);
  const cubbies = useRef<(HTMLAnchorElement | null)[]>([]);
  const timers = useRef<number[]>([]);
  const start = useRef<{ x: number; y: number; id: number; dragging: boolean } | null>(null);

  const name = (i: number) => routeTitle(t, destinations[i].href, destinations[i].title);
  const place = routeTitle(t, best.href, best.title);
  // What the ghost says when you ask: on code pages and the 404, what the code means.
  const said = (lang === "hi" ? detailsHi : undefined) ?? details ?? t.whisper(place);
  const greeting = (lang === "hi" ? greetingHi : undefined) ?? greetingEn;
  const seed = fnv1a(path);
  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));

  useEffect(() => {
    setMounted(true);
    const list = timers.current;
    return () => list.forEach((id) => window.clearTimeout(id));
  }, []);

  // The ghost leans gently toward the pointer (fine pointers only, never when calm).
  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    let frame = 0;
    const onMove = (e: PointerEvent) => {
      if (frame || still()) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        const el = ghost.current;
        if (!el) return;
        const r = el.getBoundingClientRect();
        const dx = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / 500));
        const dy = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / 500));
        el.style.setProperty("--fx", `${(dx * 16).toFixed(1)}px`);
        el.style.setProperty("--fy", `${(dy * 10).toFixed(1)}px`);
        el.style.setProperty("--tilt", `${(dx * 6).toFixed(1)}deg`);
      });
    };
    window.addEventListener("pointermove", onMove);
    return () => window.removeEventListener("pointermove", onMove);
  }, [still]);

  // ---- Ask the ghost: the answer types into the bubble and is read aloud ----
  const words = said.split(" ");
  const hush = () => {
    voice.current?.pause();
    voice.current = null;
    if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
    setTalking(false);
  };
  // Type the words out over `ms` milliseconds.
  const typeOver = (ms: number) => {
    const step = Math.max(90, Math.min(320, ms / words.length));
    words.forEach((_, i) => later(() => setTyped(i + 1), i * step));
  };
  // The browser's own voice: only a fallback if a recording is missing.
  const speakBrowser = (text: string) => {
    if (!("speechSynthesis" in window)) return typeOver(words.length * 190);
    const synth = window.speechSynthesis;
    synth.cancel();
    const u = new SpeechSynthesisUtterance(text);
    const want = lang === "hi" ? "hi" : "en";
    const voices = synth.getVoices().filter((v) => v.lang.toLowerCase().startsWith(want));
    u.voice = voices.find((v) => /female|zira|samantha|aria|jenny|swara|kalpana/i.test(v.name)) ?? voices[0] ?? null;
    u.lang = u.voice?.lang ?? (lang === "hi" ? "hi-IN" : "en-US");
    u.rate = 0.92;
    u.pitch = 1.45;
    u.onstart = () => setTalking(true);
    u.onend = u.onerror = () => setTalking(false);
    synth.speak(u);
    typeOver(words.length * 190);
  };
  // The ghost's own recorded voice (made with Kokoro, see README), in English or
  // Hindi; the words type out in time with it.
  const speak = (text: string) => {
    if (!sound.isOn()) return typeOver(words.length * 190);
    if (code === undefined || !details) return speakBrowser(text);
    const a = new Audio(`/voice/${lang === "hi" ? "hi" : "en"}/${code}.mp3`);
    voice.current = a;
    a.volume = 0.95;
    a.onplaying = () => {
      setTalking(true);
      typeOver((a.duration || words.length * 0.19) * 1000 * 0.92);
    };
    a.onended = a.onpause = () => setTalking(false);
    a.onerror = () => {
      if (voice.current === a) speakBrowser(text);
    };
    a.play().catch(() => voice.current === a && speakBrowser(text));
  };
  const light = () => {
    timers.current.forEach((id) => window.clearTimeout(id));
    timers.current = [];
    hush();
    setLightMsg("");
    sound.play("crackle");
    setSelected(0);
    setListen("listening");
    if (still()) {
      setListen("heard");
      setTyped(words.length);
      setLightMsg(said);
      speak(said);
      return;
    }
    setTyped(0);
    later(() => sound.play("chime"), 300);
    later(() => {
      setListen("heard");
      setLightMsg(said);
      speak(said);
    }, 450);
  };

  // a new language mid-answer: stop and let them ask again
  useEffect(() => {
    hush();
    setListen("idle");
  }, [lang]);

  // stop talking when sound is turned off or the page goes away
  useEffect(() => {
    if (!soundOn) hush();
  }, [soundOn]);
  useEffect(() => () => hush(), []);

  // ---- delivery ----
  const reset = useCallback(() => {
    timers.current.forEach((id) => window.clearTimeout(id));
    timers.current = [];
    setTarget(null);
    setFlight(null);
    setDrag(null);
    setOver(null);
    setSelected(0);
    setAnnounce(t.srReset);
    sound.play("crumple");
  }, [t]);

  const deliver = useCallback(
    (i: number, from?: { x: number; y: number }) => {
      if (target !== null) return;
      const dest = destinations[i];
      setSelected(i);
      setTarget(i);
      setAnnounce(t.srDelivered(routeTitle(t, dest.href, dest.title)));
      sound.play("ghost");
      const calm = still();
      const g = ghost.current?.getBoundingClientRect();
      const c = cubbies.current[i]?.getBoundingClientRect();
      if (g && c && !calm) {
        const ox = from?.x ?? 0;
        const oy = from?.y ?? 0;
        setFlight({ x: c.left + c.width / 2 - (g.left - ox + g.width / 2), y: c.top + c.height / 2 - (g.top - oy + g.height / 2) });
      }
      setDrag(null);
      later(() => sound.play("thunk"), calm ? 50 : FLY_MS - 150);
      later(() => router.push(dest.href), calm ? 250 : FLY_MS + 150);
    },
    [destinations, router, still, t, target],
  );

  // Escape puts the ghost back, unless a dialog owns the key.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented) return;
      if (document.querySelector("dialog[open]")) return;
      const inside = rack.current?.contains(document.activeElement) || document.activeElement === document.body;
      if (inside && (target !== null || selected !== 0 || drag)) reset();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [reset, selected, target, drag]);

  const move = (to: number) => {
    const n = destinations.length;
    const i = ((to % n) + n) % n;
    setSelected(i);
    cubbies.current[i]?.focus();
  };

  const onKeyDown = (e: React.KeyboardEvent, i: number) => {
    if (target !== null) return;
    const keys: Record<string, () => void> = {
      ArrowRight: () => move(i + 1),
      ArrowDown: () => move(i + 1),
      ArrowLeft: () => move(i - 1),
      ArrowUp: () => move(i - 1),
      Home: () => move(0),
      End: () => move(destinations.length - 1),
      " ": () => setSelected(i),
      Enter: () => deliver(i),
    };
    const fn = keys[e.key];
    if (fn) {
      e.preventDefault();
      fn();
    }
  };

  const onCubbyClick = (e: React.MouseEvent, i: number) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return; // new-tab clicks go through
    e.preventDefault();
    deliver(i); // one click or tap: the ghost flies straight into that box
  };

  // Poke the ghost: it wiggles and giggles.
  const pokes = useRef(0);
  const poke = () => {
    const next = ++pokes.current;
    setGiggle(next);
    if (next % 3 === 0) sound.play("ghost");
    else sound.playClip(sound.CLIPS.laugh, 0.7);
  };

  // ---- drag the ghost into a cubby ----
  const cubbyAt = (x: number, y: number) => {
    for (const node of document.elementsFromPoint(x, y)) {
      const el = node.closest<HTMLElement>("[data-cubby]");
      if (el) return Number(el.dataset.cubby);
    }
    return null;
  };

  const onPointerDown = (e: React.PointerEvent) => {
    if (target !== null || e.button !== 0) return;
    start.current = { x: e.clientX, y: e.clientY, id: e.pointerId, dragging: false };
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const st = start.current;
    if (!st || st.id !== e.pointerId) return;
    const dx = e.clientX - st.x;
    const dy = e.clientY - st.y;
    if (!st.dragging) {
      if (Math.hypot(dx, dy) < DRAG_START) return;
      st.dragging = true;
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
      sound.play("slide");
    }
    setDrag({ x: dx, y: dy });
    const hit = cubbyAt(e.clientX, e.clientY);
    if (hit !== over) {
      setOver(hit);
      if (hit !== null) {
        setSelected(hit);
        sound.play("plink", hit);
      }
    }
  };

  const onPointerUp = (e: React.PointerEvent) => {
    const st = start.current;
    start.current = null;
    if (!st) return;
    if (!st.dragging) {
      poke();
      return;
    }
    const hit = cubbyAt(e.clientX, e.clientY);
    setOver(null);
    if (hit !== null) deliver(hit, { x: e.clientX - st.x, y: e.clientY - st.y });
    else setDrag(null);
  };

  // The ghost's line changes on visits 1, 2 and 3+.
  const heard = listen === "heard";

  const delivering = target !== null;
  const destIndex = target ?? selected;
  const ghostStyle = flight
    ? { transform: `translate(${flight.x}px, ${flight.y}px) scale(0.22) rotate(-14deg)`, opacity: 0.2 }
    : drag
      ? { transform: `translate(${drag.x}px, ${drag.y}px) rotate(-6deg)` }
      : undefined;

  return (
    <div className={s.counterWrap} lang={lang}>
      <section className={s.stage} aria-label="The ghost of this page" data-light={listen}>
        <div className={s.bubble}>
          <p className={`copy ${s.bubbleText}`}>
            {listen !== "idle" ? (
              <>
                {words.slice(0, typed).join(" ")}
                {typed < words.length && (
                  <>
                    <span className={s.caret} aria-hidden="true" />
                    {/* the rest is laid out but invisible, so the bubble doesn't grow while typing */}
                    <span className={s.untyped} aria-hidden="true">{" " + words.slice(typed).join(" ")}</span>
                  </>
                )}
              </>
            ) : (
              <>
                {greeting ?? t.greet[Math.min(visit, 3) - 1]}
                {details && code !== undefined && <span className={s.askHint}>{t.askHint(code)}</span>}
              </>
            )}
          </p>
        </div>

        <div
          ref={ghost}
          role="button"
          tabIndex={0}
          aria-label="Poke the ghost"
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              poke();
            }
          }}
          className={`${s.ghostWrap} ${drag ? s.dragging : ""} ${flight ? s.flying : ""}`}
          data-talking={talking || undefined}
          style={{ ...ghostStyle, ["--delay" as string]: `${-(seed % 3000)}ms` }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={() => {
            start.current = null;
            setDrag(null);
            setOver(null);
          }}
        >
          <div className={s.ghostFloat} data-giggle={giggle === 0 ? undefined : giggle % 2}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={art.src}
              width={art.w}
              height={art.h}
              alt={`${art.alt}. It is the ghost of this missing page.`}
              className={s.ghostImg}
              draggable={false}
              fetchPriority="high"
            />
            <svg className={s.glow} viewBox="0 0 100 100" aria-hidden="true" focusable="false">
              <circle cx="50" cy="50" r="40" fill="none" stroke="currentColor" strokeWidth="3" strokeDasharray="3 9" strokeLinecap="round" />
              <circle cx="50" cy="50" r="27" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="2 7" strokeLinecap="round" />
            </svg>
          </div>
        </div>

        <button
          type="button"
          className={`button ${s.lanternBtn}`}
          data-nudge={!asked || undefined}
          onClick={() => {
            setAsked(true);
            light();
          }}
        >
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
            <path d="M4 5h16v10H9l-4 4v-4H4z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
            <path d="M8 10h.01M12 10h.01M16 10h.01" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
          </svg>
          {listen === "idle" ? t.listen : t.listenAgain}
        </button>

        <p className={s.srOnly} aria-live="polite">
          {lightMsg}
        </p>
      </section>

      <section ref={rack} className={`${s.rackArea} ${delivering ? s.delivering : ""}`} aria-label={t.poolLabel}>
        <p id="pool-label" className={s.srOnly}>
          {t.poolLabel} {t.dragHint}
        </p>
        <div className={s.rack}>
          <ul className={s.cubbies} role={mounted ? "radiogroup" : undefined} aria-labelledby={mounted ? "pool-label" : undefined}>
            {destinations.map((d, i) => {
              const title = name(i);
              return (
                <li key={d.href} role={mounted ? "none" : undefined}>
                  <a
                    ref={(el) => {
                      cubbies.current[i] = el;
                    }}
                    href={d.href}
                    className={s.cubby}
                    data-cubby={i}
                    data-over={over === i || undefined}
                    data-lit={(heard && i === 0) || undefined}
                    data-target={target === i || undefined}
                    role={mounted ? "radio" : undefined}
                    aria-checked={mounted ? selected === i : undefined}
                    tabIndex={mounted ? (selected === i ? 0 : -1) : undefined}
                    aria-label={i === 0 ? `${title}, ${t.bestGuess}` : undefined}
                    onClick={(e) => onCubbyClick(e, i)}
                    onKeyDown={(e) => onKeyDown(e, i)}
                    onFocus={() => sound.play("plink", i)}
                    onPointerEnter={(e) => e.pointerType === "mouse" && sound.play("plink", i)}
                  >
                    <span className={s.slot} aria-hidden="true">
                      <svg viewBox="0 0 40 28" focusable="false">
                        <rect x="2" y="4" width="36" height="22" rx="2" />
                        <path d="M2 5 L20 17 L38 5" />
                      </svg>
                    </span>
                    <span className={s.plate}>{title}</span>
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
        <div className={s.actions}>
          <a
            className={`button ${s.deliver}`}
            href={destinations[destIndex].href}
            aria-disabled={delivering || undefined}
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
              e.preventDefault();
              deliver(selected);
            }}
          >
            {t.deliver}
          </a>
          {mounted && (delivering || selected !== 0) && (
            <button type="button" className="button" onClick={reset}>
              {t.startOver}
            </button>
          )}
          {delivering && (
            <span className={s.status} aria-hidden="true">
              {t.delivered(name(destIndex))}
            </span>
          )}
          {extra}
        </div>
        <p className={s.srOnly} aria-live="polite">
          {announce}
        </p>
      </section>
    </div>
  );
}
