"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { ShellSpec } from "@/lib/shell";
import { en } from "@/lib/i18n";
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

// Three occupied shells (plus a small Home shell when Home isn't a guess).
// Before hydration, and with JS off, every shell is a plain link.
// After mount they act as a radio group: arrows move, Enter or the
// "Deliver the letter" button delivers, Escape or "Start over" resets.
export function Pool({ shells, letter }: Props) {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [selected, setSelected] = useState(0);
  const [target, setTarget] = useState<number | null>(null);
  const [announce, setAnnounce] = useState("");
  const refs = useRef<(HTMLAnchorElement | null)[]>([]);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => {
    setMounted(true);
    return () => window.clearTimeout(timer.current);
  }, []);

  const reset = useCallback(() => {
    window.clearTimeout(timer.current);
    setTarget(null);
    setSelected(0);
    setAnnounce(en.srReset);
  }, []);

  const deliver = useCallback(
    (i: number) => {
      if (target !== null) return;
      const dest = shells[i];
      setSelected(i);
      setTarget(i);
      setAnnounce(en.srDelivered(dest.title));
      const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      timer.current = window.setTimeout(() => router.push(dest.href), calm ? DELIVER_MS_CALM : DELIVER_MS);
    },
    [router, shells, target],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && (target !== null || selected !== 0)) reset();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [reset, selected, target]);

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

  const delivering = target !== null;
  const dest = shells[target ?? selected];

  return (
    <div className={delivering ? s.delivering : undefined}>
      {letter}
      <p id="pool-label" className={`eyebrow ${s.counterTitle}`} style={{ marginTop: "1.2rem" }}>
        {en.poolLabel}
      </p>
      <ul
        className={s.pool}
        role={mounted ? "radiogroup" : undefined}
        aria-labelledby={mounted ? "pool-label" : undefined}
      >
        {shells.map((sh, i) => {
          const checked = mounted && selected === i;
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
                role={mounted ? "radio" : undefined}
                aria-checked={mounted ? checked : undefined}
                tabIndex={mounted ? (selected === i ? 0 : -1) : undefined}
                aria-label={i === 0 ? `${sh.title}, ${en.srBestGuess}` : undefined}
                onClick={(e) => onClick(e, i)}
                onKeyDown={(e) => onKeyDown(e, i)}
              >
                {i === 0 && !sh.home && <span className={s.best} aria-hidden="true">{en.srBestGuess}</span>}
                <Shell spec={sh.spec} occupied />
                <span className={s.shellTitle}>{sh.title}</span>
                <span className={s.shellBlurb}>{sh.blurb}</span>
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
          {en.deliver}
        </a>
        {mounted && (delivering || selected !== 0) && (
          <button type="button" className="button" onClick={reset}>
            {en.startOver}
          </button>
        )}
        {delivering && (
          <span className={s.status} aria-hidden="true">
            {en.delivered(dest.title)}
          </span>
        )}
      </div>
      <p className={s.srOnly} aria-live="polite">
        {announce}
      </p>
    </div>
  );
}
