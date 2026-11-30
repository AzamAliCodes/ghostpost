"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { COPY, type Copy, type Lang } from "@/lib/i18n";
import { load, recordVisit, save, type StampRecord } from "@/lib/storage";
import * as sound from "@/lib/sound";
import { booThisLoad } from "@/lib/intro";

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
  /** The visitor's date (YYYY-MM-DD); worked out in the browser when left out. */
  today?: string;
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
  const soundOnRef = useRef(false);

  // After mount: read what this browser remembers. Never during render.
  useEffect(() => {
    let saved = load();
    let isNew = false;
    if (counted !== path) {
      counted = path;
      const r = recordVisit(path, today || new Intl.DateTimeFormat("en-CA").format(new Date()));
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
    // Sound is on by default. Nothing plays until the visitor's first click or
    // key press (browsers and the hackathon rules both require that); that first
    // click plays the Boo. Muting is remembered.
    if (saved.sound !== false) {
      sound.want(["stamp", "postmark", "flip", "page", "tap", "rustle", "slide", "envelope", "thunk", "crumple"], true);
      setSoundOn(true);
      soundOnRef.current = true;
      let greeted = false;
      const greet = (auto = false) => {
        if (greeted) return;
        greeted = true;
        sound.greetOnce(auto);
        sound.startAmbient();
      };
      // Sound is on unless muted: start it right away where the browser allows
      // (e.g. after a click on another page of this site); otherwise on the first click.
      void sound.tryAutostart().then((ok) => {
        if (ok) greet(true);
      });
      const wake = (e: Event) => {
        // A click on the sound button itself means "mute", not "play".
        if ((e.target as Element | null)?.closest?.("[data-sound-toggle]")) return;
        window.removeEventListener("pointerdown", wake, true);
        window.removeEventListener("keydown", wake, true);
        if (!soundOnRef.current) return;
        sound.enable();
        // A first click on a control (Ask the ghost, a box, Save, a link) is about
        // that control: just switch sound on, no Boo.
        if ((e.target as Element | null)?.closest?.("button, a, input, select, textarea, [role=button], [role=radio], [data-cubby], dialog")) {
          greeted = true;
          sound.startAmbient();
          return;
        }
        // Sound was blocked on load (browsers do this after a refresh): replay the
        // Boo blast with its sound on this first click instead.
        if (!sound.hasGreeted() && booThisLoad()) window.dispatchEvent(new Event("ghost-burst"));
        greet();
      };
      window.addEventListener("pointerdown", wake, true);
      window.addEventListener("keydown", wake, true);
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
    // "On" but not heard yet (the browser waits for a click): this click starts
    // the sound instead of muting it, so nobody mutes it by accident.
    if (soundOnRef.current && !sound.isPlaying()) {
      sound.enable();
      sound.play("tap");
      sound.startAmbient();
      return;
    }
    if (soundOnRef.current) {
      soundOnRef.current = false;
      sound.mute();
      setSoundOn(false);
      save({ sound: false });
    } else {
      soundOnRef.current = true;
      sound.enable();
      setSoundOn(true);
      save({ sound: true });
      // just switches sound on (the Boo only comes on load, never from this button)
      sound.play("tap");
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
