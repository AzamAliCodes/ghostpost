"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { ShellSpec } from "@/lib/shell";
import { routeTitle } from "@/lib/i18n";
import * as sound from "@/lib/sound";
import { useOffice } from "./OfficeContext";
import { Shell } from "./Shell";
import s from "./office.module.css";

export type PoolShell = { href: string; title: string; blurb: string; spec: ShellSpec; home?: boolean };

type Props = {
  shells: PoolShell[];
  /** The envelope, rendered on the server. */
  letter: React.ReactNode;
};

const DELIVER_MS = 600;
const DELIVER_MS_CALM = 200;
const DRAG_START = 6;

// Three occupied shells (plus a small Home shell when Home isn't a guess).
// Before hydration, and with JS off, every shell is a plain link.
// After mount they act as a radio group: arrows move, Enter or "Deliver the
// letter" delivers, Escape or "Start over" resets. The letter can also be
// dragged onto a shell; drag is an extra, never the only way.
export function Pool({ shells, letter }: Props) {
  const router = useRouter();
  const { t, lang, still } = useOffice();
  const [mounted, setMounted] = useState(false);
  const [selected, setSelected] = useState(0);
  const [target, setTarget] = useState<number | null>(null);
  const [announce, setAnnounce] = useState("");
  const [drag, setDrag] = useState<{ x: number; y: number } | null>(null);
  const [over, setOver] = useState<number | null>(null);
  const refs = useRef<(HTMLAnchorElement | null)[]>([]);
  const root = useRef<HTMLDivElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const start = useRef<{ x: number; y: number; id: number; dragging: boolean } | null>(null);

  const name = (i: number) => routeTitle(t, shells[i].href, shells[i].title);

  useEffect(() => {
    setMounted(true);
    return () => window.clearTimeout(timer.current);
  }, []);

  const reset = useCallback(() => {
    window.clearTimeout(timer.current);
    setTarget(null);
    setSelected(0);
    setDrag(null);
    setOver(null);
    setAnnounce(t.srReset);
    sound.play("slide");
  }, [t]);

  const deliver = useCallback(
    (i: number) => {
      if (target !== null) return;
      const dest = shells[i];
      setSelected(i);
      setTarget(i);
      setAnnounce(t.srDelivered(routeTitle(t, dest.href, dest.title)));
      sound.play("thunk");
      window.setTimeout(() => sound.play("tap"), 130);
      timer.current = window.setTimeout(() => router.push(dest.href), still() ? DELIVER_MS_CALM : DELIVER_MS);
    },
    [router, shells, target, t, still],
  );

  // Escape puts the letter back, unless a dialog owns the key.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented) return;
      if (document.querySelector("dialog[open]")) return;
      const inside = root.current?.contains(document.activeElement) || document.activeElement === document.body;
      if (inside && (target !== null || selected !== 0 || drag)) reset();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [reset, selected, target, drag]);

  const move = (to: number) => {
    const n = shells.length;
    const i = ((to % n) + n) % n;
    setSelected(i);
    refs.current[i]?.focus();
  };

  const onKeyDown = (e: React.KeyboardEvent, i: number) => {
    if (target !== null) return;
    switch (e.key) {
      case "ArrowRight":
      case "ArrowDown":
        e.preventDefault();
        move(i + 1);
        break;
      case "ArrowLeft":
      case "ArrowUp":
        e.preventDefault();
        move(i - 1);
        break;
      case "Home":
        e.preventDefault();
        move(0);
        break;
      case "End":
        e.preventDefault();
        move(shells.length - 1);
        break;
      case " ":
        e.preventDefault();
        setSelected(i);
        break;
      case "Enter":
        e.preventDefault();
        deliver(i);
        break;
    }
  };

  const onClick = (e: React.MouseEvent, i: number) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return; // let new-tab clicks through
    e.preventDefault();
    if (selected === i) deliver(i);
    else setSelected(i);
  };

  // ---- drag the letter onto a shell ----
  // The dragged letter sits under the pointer, so look through every layer.
  const shellAt = (x: number, y: number) => {
    for (const node of document.elementsFromPoint(x, y)) {
      const el = node.closest<HTMLElement>("[data-shell-index]");
      if (el) return Number(el.dataset.shellIndex);
    }
    return null;
  };

  const onPointerDown = (e: React.PointerEvent) => {
    if (target !== null || e.button !== 0) return;
    // On touch, only the stamp corner is a grip, so the page still scrolls.
    if (e.pointerType === "touch" && !(e.target as HTMLElement).closest("[data-grip]")) return;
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
    const hit = shellAt(e.clientX, e.clientY);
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
    if (!st || !st.dragging) return;
    const hit = shellAt(e.clientX, e.clientY);
    setDrag(null);
    setOver(null);
    if (hit !== null) deliver(hit);
  };

  const delivering = target !== null;
  const destIndex = target ?? selected;
  const dest = shells[destIndex];

  return (
    <div ref={root} className={`${delivering ? s.delivering : ""} ${drag ? s.dragging : ""}`} lang={lang}>
      <div
        className={s.letterHandle}
        style={drag ? { transform: `translate(${drag.x}px, ${drag.y}px) rotate(-4deg)` } : undefined}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={() => {
          start.current = null;
          setDrag(null);
          setOver(null);
        }}
      >
        {letter}
      </div>
      <p id="pool-label" className={`eyebrow ${s.poolTitle}`}>
        {t.poolLabel}
      </p>
      <p className={s.hint}>{t.dragHint}</p>
      <ul className={s.pool} role={mounted ? "radiogroup" : undefined} aria-labelledby={mounted ? "pool-label" : undefined}>
        {shells.map((sh, i) => {
          const checked = mounted && selected === i;
          const title = name(i);
          return (
            <li key={sh.href} className={sh.home ? s.poolHome : undefined} role={mounted ? "none" : undefined}>
              <a
                ref={(el) => {
                  refs.current[i] = el;
                }}
                href={sh.href}
                className={`${s.shell} ${sh.home ? s.shellHome : ""}`}
                data-shell-index={i}
                data-target={target === i ? "true" : undefined}
                data-over={over === i ? "true" : undefined}
                role={mounted ? "radio" : undefined}
                aria-checked={mounted ? checked : undefined}
                tabIndex={mounted ? (selected === i ? 0 : -1) : undefined}
                aria-label={i === 0 && !sh.home ? `${title}, ${t.bestGuess}` : undefined}
                onClick={(e) => onClick(e, i)}
                onKeyDown={(e) => onKeyDown(e, i)}
                onFocus={() => sound.play("plink", i)}
                onPointerEnter={(e) => e.pointerType === "mouse" && sound.play("plink", i)}
              >
                {i === 0 && !sh.home && (
                  <span className={s.best} aria-hidden="true">
                    {t.bestGuess}
                  </span>
                )}
                <Shell spec={sh.spec} occupied />
                <span className={s.shellTitle}>{title}</span>
                <span className={s.shellBlurb} lang="en">
                  {sh.blurb}
                </span>
              </a>
            </li>
          );
        })}
      </ul>
      <div className={s.actions}>
        <a
          className={`button ${s.deliver}`}
          href={dest.href}
          aria-disabled={delivering || undefined}
          onClick={(e) => {
            if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
            e.preventDefault();
            deliver(selected);
          }}
        >
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
            <rect x="3" y="6" width="18" height="13" rx="1.5" fill="none" stroke="currentColor" strokeWidth="2" />
            <path d="M3 7l9 7 9-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
          </svg>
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
      </div>
      <p className={s.srOnly} aria-live="polite">
        {announce}
      </p>
    </div>
  );
}
