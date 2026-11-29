"use client";

import { useEffect } from "react";
import * as sound from "@/lib/sound";

// The stamp wall on Home: a soft paper flick each time a stamp turns over
// (hover with a mouse, or keyboard focus). One listener for the whole wall.
export function WallSounds({ wallId }: { wallId: string }) {
  useEffect(() => {
    const wall = document.getElementById(wallId);
    if (!wall) return;
    let current: Element | null = null;
    const flip = (e: Event) => {
      const card = (e.target as Element | null)?.closest?.("a");
      if (!card || card === current) return;
      current = card;
      sound.play("flip");
    };
    const hover = (e: PointerEvent) => e.pointerType === "mouse" && flip(e);
    const leave = () => (current = null);
    wall.addEventListener("pointerover", hover);
    wall.addEventListener("focusin", flip);
    wall.addEventListener("pointerleave", leave);
    return () => {
      wall.removeEventListener("pointerover", hover);
      wall.removeEventListener("focusin", flip);
      wall.removeEventListener("pointerleave", leave);
    };
  }, [wallId]);
  return null;
}
