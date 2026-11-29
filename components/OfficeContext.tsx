"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { COPY, type Copy, type Lang } from "@/lib/i18n";
import { load, recordVisit, save, type StampRecord } from "@/lib/storage";
import * as sound from "@/lib/sound";

export type ListenState = "idle" | "listening" | "heard";

type Office = {
  path: string;
  best: { href: string; title: string };
  confident: boolean;
  lang: Lang;
  t: Copy;
  setLang: (l: Lang) => void;
  soundOn: boolean;
  toggleSound: () => void;
  calm: boolean;
  setCalm: (v: boolean) => void;
  /** Calm tide or the OS reduced-motion setting. */
  still: () => boolean;
  visit: number;
  stamps: StampRecord[];
  notes: string[];
  addNote: (n: string) => void;
  listen: ListenState;
  setListen: (s: ListenState) => void;
};

const Ctx = createContext<Office | null>(null);

export function useOffice() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useOffice outside OfficeProvider");
  return v;
}

let counted = ""; // guards React strict-mode double effects: one visit per page load

type Props = {
  path: string;
  best: { href: string; title: string };
  confident: boolean;
  /** ISO date from the server, so the album date matches the postmark. */
  today: string;
  children: React.ReactNode;
};

export function OfficeProvider({ path, best, confident, today, children }: Props) {
  const [lang, setLangState] = useState<Lang>("en");
  const [soundOn, setSoundOn] = useState(false);
  const [calm, setCalmState] = useState(false);
  const [visit, setVisit] = useState(1);
  const [stamps, setStamps] = useState<StampRecord[]>([]);
  const [notes, setNotes] = useState<string[]>([]);
  const [listen, setListen] = useState<ListenState>("idle");

  // After mount: read what this browser remembers. Never during render.
  useEffect(() => {
    let saved = load();
    let isNew = false;
    if (counted !== path) {
      counted = path;
      const r = recordVisit(path, today);
      saved = r.saved;
      isNew = r.isNew;
    }
    setVisit(Math.max(1, saved.visits));
    setStamps(saved.stamps);
    setNotes(saved.notes ?? []);
    if (saved.lang) setLangState(saved.lang);
    // The old "Less motion" toggle is gone; clear any value it left behind so the
    // opening burst is not silently skipped. The OS reduced-motion setting still applies.
    if (saved.calm) save({ calm: false });
    if (saved.sound) {
      // The visitor switched sound on before: greet them with the Boo sound on
      // every load (refresh too). If the browser still blocks audio until a
      // click, their first click anywhere plays it instead.
      setSoundOn(true);
      let greeted = false;
      const greet = () => {
        if (greeted) return;
        greeted = true;
        sound.greetOnce();
        sound.startAmbient();
        if (saved.visits === 3) window.setTimeout(() => sound.play("postmaster"), 2400);
      };
      void sound.tryAutostart().then((ok) => {
        if (ok) greet();
      });
      const wake = () => {
        sound.enable();
        // Sound was blocked on load (browsers do this after a refresh): replay the
        // Boo blast with its sound on this first click instead.
        if (!sound.hasGreeted()) window.dispatchEvent(new Event("ghost-burst"));
        greet();
      };
      window.addEventListener("pointerdown", wake, { once: true, capture: true });
      window.addEventListener("keydown", wake, { once: true, capture: true });
      return () => {
        window.removeEventListener("pointerdown", wake, true);
        window.removeEventListener("keydown", wake, true);
      };
    }
  }, [path, today]);

  // Leaving the office (delivery, Home) is a client navigation: stop every
  // loop so nothing keeps playing on a page that has no mute control.
  useEffect(
    () => () => {
      sound.stopAmbient();
    },
    [],
  );

  // Ambient tide pauses when the tab is hidden.
  useEffect(() => {
    const onVis = () => {
      if (document.hidden) sound.stopAmbient();
      else if (sound.isOn()) sound.startAmbient();
    };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (calm) root.dataset.calm = "true";
    else delete root.dataset.calm;
  }, [calm]);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    save({ lang: l });
    sound.play("page");
  }, []);

  const toggleSound = useCallback(() => {
    if (sound.isOn()) {
      sound.mute();
      setSoundOn(false);
      save({ sound: false });
    } else {
      sound.enable();
      setSoundOn(true);
      save({ sound: true });
      // The first thing you hear: the ghosts burst out again with a "wooo"
      // and a laugh (recorded CC0 clips).
      window.dispatchEvent(new Event("ghost-burst"));
      sound.playClip(sound.CLIPS.woo);
      window.setTimeout(() => sound.playClip(sound.CLIPS.laugh, 0.8), 1100);
      sound.startAmbient();
    }
  }, []);

  const setCalm = useCallback((v: boolean) => {
    setCalmState(v);
    sound.setCalm(v);
    save({ calm: v });
    if (!v && sound.isOn()) sound.startAmbient();
  }, []);

  const addNote = useCallback((n: string) => {
    setNotes((cur) => {
      const next = [n, ...cur].slice(0, 20);
      save({ notes: next });
      return next;
    });
    sound.play("tap");
  }, []);

  const still = useCallback(
    () => calm || (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches),
    [calm],
  );

  const value = useMemo<Office>(
    () => ({
      path, best, confident, lang, t: COPY[lang], setLang, soundOn, toggleSound, calm, setCalm, still,
      visit, stamps, notes, addNote, listen, setListen,
    }),
    [path, best, confident, lang, setLang, soundOn, toggleSound, calm, setCalm, still, visit, stamps, notes, addNote, listen],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
