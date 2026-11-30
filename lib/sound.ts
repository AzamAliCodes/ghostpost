import { afterIntro, booThisLoad, interactedHere } from "./intro";
// Every sound in the office: paper and stamp sounds are short CC0 recordings
// (public/sounds/paper-*.mp3); the rest is synthesised with Web Audio.
// Silent until enable() is called from a click or key press.
// Master gain 0.7; one sound per channel with a 40 ms minimum gap.

export type SoundName =
  | "bell" | "plink" | "sea" | "tick" | "slide" | "thunk" | "tap" | "blips"
  | "drawer" | "page" | "chime" | "postmaster" | "crackle" | "ghost" | "laugh"
  | "stamp" | "postmark" | "crumple" | "flip" | "envelope" | "rustle" | "thump";

let ctx: AudioContext | null = null;
let out: GainNode | null = null;
let on = false;
let calm = false;
const last: Partial<Record<SoundName, number>> = {};
const db = (d: number) => Math.pow(10, d / 20);
const buffers: Record<string, AudioBuffer> = {};

function buf(kind: "white" | "brown") {
  if (buffers[kind]) return buffers[kind];
  const c = ctx!;
  const b = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
  const d = b.getChannelData(0);
  // Deterministic noise (xorshift), so nothing random is involved.
  let x = 2463534242, l = 0;
  for (let i = 0; i < d.length; i++) {
    x ^= x << 13; x ^= x >>> 17; x ^= x << 5;
    const w = ((x >>> 0) / 4294967296) * 2 - 1;
    d[i] = kind === "white" ? w : (l = (l + 0.02 * w) / 1.02) * 3.5;
  }
  return (buffers[kind] = b);
}

// Everything was too quiet on laptop speakers: lift all sounds, and let a
// compressor on the master bus keep the loud ones from clipping.
const BOOST = 2.5;

function gainAt(t: number, attack: number, peak: number, decay: number, dest: AudioNode = out!) {
  peak = Math.min(1, peak * (dest === out ? BOOST : 1));
  const g = ctx!.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
  g.connect(dest);
  return g;
}

function tone(type: OscillatorType, f0: number, t: number, dur: number, level: number, f1 = f0, attack = 0.005) {
  const o = ctx!.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(f0, t);
  if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  o.connect(gainAt(t, attack, level, dur));
  o.start(t);
  o.stop(t + attack + dur + 0.05);
}

function noise(t: number, dur: number, level: number, type: BiquadFilterType, f0: number, f1 = f0, kind: "white" | "brown" = "white", attack = 0.003) {
  const s = ctx!.createBufferSource();
  s.buffer = buf(kind);
  const f = ctx!.createBiquadFilter();
  f.type = type;
  f.frequency.setValueAtTime(f0, t);
  if (f1 !== f0) f.frequency.exponentialRampToValueAtTime(f1, t + dur);
  s.connect(f);
  f.connect(gainAt(t, attack, level, dur));
  s.start(t, (t * 7.3) % 1);
  s.stop(t + attack + dur + 0.05);
  return s;
}

const NOTES = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1568, 2093];

// The sea inside a shell: brown noise, 700 Hz low-pass, swelled by an LFO.
function swell(t: number, dur: number, level: number, cutoff: number, rate: number) {
  const c = ctx!;
  const s = c.createBufferSource();
  s.buffer = buf("brown");
  s.loop = true;
  const f = c.createBiquadFilter();
  f.type = "lowpass";
  f.frequency.value = cutoff;
  const g = c.createGain();
  g.gain.value = level * 0.6 * BOOST;
  const lfo = c.createOscillator();
  const depth = c.createGain();
  lfo.frequency.value = rate;
  depth.gain.value = level * 0.4 * BOOST;
  lfo.connect(depth).connect(g.gain);
  let fade: GainNode;
  if (isFinite(dur)) {
    fade = gainAt(t, Math.min(0.6, dur / 3), 1, dur);
  } else {
    fade = c.createGain();
    fade.gain.setValueAtTime(0.0001, t);
    fade.gain.exponentialRampToValueAtTime(1, t + 3);
    fade.connect(out!);
  }
  s.connect(f).connect(g).connect(fade);
  s.start(t);
  lfo.start(t);
  if (isFinite(dur)) { s.stop(t + dur + 1); lfo.stop(t + dur + 1); }
  return { s, lfo, g, lfoNode: lfo };
}

const SOUNDS: Partial<Record<SoundName, (t: number, arg: number) => void>> = {
  bell: (t) => { tone("triangle", 1320, t, 0.6, db(-14)); tone("triangle", 1980, t, 0.6, db(-20)); },
  plink: (t, i) => tone("sine", NOTES[i % 3], t, 0.18, db(-22)),
  sea: (t) => { swell(t, calm ? 1.2 : 2.5, db(-16), 700, 0.25); },
  tick: (t) => { noise(t, 0.008, db(-26), "bandpass", 3000); },
  slide: (t) => { noise(t, 0.2, db(-20), "bandpass", 1200, 2400); },
  thunk: (t) => { tone("sine", 110, t, 0.12, db(-12), 55); noise(t, 0.01, db(-18), "highpass", 1500); },
  tap: (t) => { noise(t, 0.03, db(-18), "lowpass", 900); },
  blips: (t, n) => { for (let i = 0; i < n; i++) tone("sine", 420, t + i * 0.09, 0.06, db(-24), 840); },
  drawer: (t) => { noise(t, 0.25, db(-18), "lowpass", 500, 300, "brown", 0.04); tone("sine", 90, t + 0.25, 0.12, db(-18)); },
  page: (t) => { noise(t, 0.15, db(-20), "bandpass", 2000, 4000); },
  chime: (t) => { [3, 4, 5].forEach((n, i) => tone("triangle", NOTES[n], t + i * 0.08, 0.35, db(-18))); },
  postmaster: (t) => {
    [3, 4, 5, 6].forEach((n, i) => tone("triangle", NOTES[n], t + i * 0.09, 0.4, db(-16)));
    noise(t + 0.55, 0.03, db(-18), "lowpass", 900);
  },
  crackle: (t) => { [0, 0.03, 0.07, 0.08, 0.14, 0.19, 0.2, 0.26].forEach((d, i) => noise(t + d, 0.012, db(-18 - (i % 3) * 3), "bandpass", 2400 + i * 300)); },
  // A spooky-silly ghost laugh: "oo-hoo-hoo-hoo", falling, with a wobble.
  laugh: (t) => {
    const c = ctx!;
    [0, 0.22, 0.4, 0.58, 0.76].forEach((d, i) => {
      const o = c.createOscillator();
      o.type = "triangle";
      const f0 = i === 0 ? 380 : 520 - i * 40;
      o.frequency.setValueAtTime(f0, t + d);
      o.frequency.exponentialRampToValueAtTime(f0 * 0.72, t + d + (i === 0 ? 0.2 : 0.15));
      const vib = c.createOscillator();
      const depth = c.createGain();
      vib.frequency.value = 9;
      depth.gain.value = 14;
      vib.connect(depth).connect(o.frequency);
      o.connect(gainAt(t + d, 0.02, db(-12), i === 0 ? 0.22 : 0.15));
      o.start(t + d); vib.start(t + d);
      o.stop(t + d + 0.3); vib.stop(t + d + 0.3);
    });
  },
  // A soft, friendly "ooo": a sine glide with a little vibrato. Never a scare.
  ghost: (t) => {
    const c = ctx!;
    const o = c.createOscillator();
    o.frequency.setValueAtTime(300, t);
    o.frequency.exponentialRampToValueAtTime(450, t + 0.5);
    o.frequency.exponentialRampToValueAtTime(380, t + 0.9);
    const vib = c.createOscillator();
    const depth = c.createGain();
    vib.frequency.value = 6;
    depth.gain.value = 6;
    vib.connect(depth).connect(o.frequency);
    o.connect(gainAt(t, 0.15, db(-24), 0.8));
    o.start(t); vib.start(t);
    o.stop(t + 1.1); vib.stop(t + 1.1);
  },
};

/** Call from a click or key press. */
export function enable() {
  if (!ctx) {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    out = ctx.createGain();
    out.gain.value = 0.7;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -18;
    comp.ratio.value = 4;
    out.connect(comp).connect(ctx.destination);
  }
  on = true;
  // Fetch this page's sounds (see want()) only once audio can really play:
  // a first visit that never clicks downloads no audio at all.
  const c = ctx;
  void c.resume().then(() => {
    if (c.state === "running") for (const url of wanted) void loadClip(url);
  }, () => {});
}

export function mute() {
  on = false;
  stopAmbient();
  void ctx?.suspend();
}

export const isOn = () => on;
/** Sound is on AND the browser has let it start (after a click or key press). */
export const isPlaying = () => on && ctx?.state === "running";

export function setCalm(v: boolean) {
  calm = v;
  if (calm) stopAmbient();
}

/** True during a click or key press (the only time a browser lets audio start). */
const inGesture = () => (typeof navigator !== "undefined" && "userActivation" in navigator ? navigator.userActivation.isActive : true);

export function play(name: SoundName, arg = 0) {
  if (!on || !ctx) return;
  if (ctx.state !== "running") {
    // Outside a click the browser keeps audio paused: skip this sound instead of
    // queueing it (queued sounds would all fire together on the next click).
    // Inside a click, wake the engine once and play right away. Never call
    // play() again from here, or a paused engine could loop forever.
    if (!inGesture()) return;
    const c = ctx;
    const asked = performance.now();
    void c.resume().then(() => {
      if (c.state === "running" && on && performance.now() - asked < 500) run(name, arg);
    }, () => {});
    return;
  }
  run(name, arg);
}

function run(name: SoundName, arg: number) {
  if (!ctx) return;
  const now = ctx.currentTime;
  const prev = last[name] ?? -1;
  if (now - prev < 0.04) return;
  last[name] = now;
  const paper = PAPER[name];
  if (paper) playClip(paper.url, paper.vol, { rate: paper.rate, gap: paper.gap, late: 700 });
  else SOUNDS[name]?.(now + 0.01, arg);
}

// ---- paper and stamp sounds (recorded, CC0; see README credits) ----
// Every action in the office is a paper action, so these replace the old synth
// clicks at the source: tap, page, slide and thunk now sound like paper too.
const P = (f: string) => `/sounds/paper-${f}.mp3`;
const PAPER: Partial<Record<SoundName, { url: string; vol: number; rate?: number; gap?: number }>> = {
  stamp: { url: P("stamp"), vol: 0.9 }, // a rubber stamp hitting paper
  postmark: { url: P("stamp"), vol: 0.6, rate: 1.25 }, // the same, lighter and quicker
  thump: { url: P("thump"), vol: 0.7 }, // something landing (download)
  crumple: { url: P("crumple"), vol: 0.55 }, // start over
  flip: { url: P("flip"), vol: 0.45, gap: 0.12 }, // turning a stamp or a page
  page: { url: P("flip"), vol: 0.6 }, // language switch
  tap: { url: P("flip"), vol: 0.4 }, // a small paper touch
  rustle: { url: P("rustle"), vol: 0.5 }, // opening the postcard
  slide: { url: P("rustle"), vol: 0.4, gap: 0.15 }, // picking the ghost up
  envelope: { url: P("envelope"), vol: 0.7 }, // into the mail slot
  thunk: { url: P("envelope"), vol: 0.7 }, // the ghost lands in a cubby
};

// Each page says which recordings it uses; only those are fetched when sound
// wakes up (anything else is fetched the first time it plays).
const wanted = new Set<string>();
/** Fetch these sounds once sound is on (a page calls this with what it plays). */
export function want(names: SoundName[], boo = false) {
  for (const n of names) {
    const p = PAPER[n];
    if (p) wanted.add(p.url);
  }
  if (boo) {
    wanted.add(CLIPS.woo);
    wanted.add(CLIPS.laugh);
  }
  if (ctx?.state === "running" && on) for (const url of wanted) void loadClip(url);
}

/** Play only if the audio engine is already running (never late, never queued). */
export function playNow(name: SoundName, arg = 0) {
  if (on && ctx?.state === "running") run(name, arg);
}

// ---- ambient tidepool (sound on, not calm, tab visible) ----
let amb: { stop: () => void } | null = null;

export function startAmbient() {
  if (!on || !ctx || calm || amb) return;
  const t = ctx.currentTime + 0.05;
  const sea = swell(t, Infinity, db(-32), 400, 0.05);
  const gaps = [6.5, 8.2, 7.1, 8.9, 6.2];
  let i = 0;
  let timer = 0;
  const drip = () => {
    if (!ctx) return;
    tone("sine", 1400, ctx.currentTime + 0.01, 0.12, db(-30), 2200);
    timer = window.setTimeout(drip, gaps[i++ % gaps.length] * 1000);
  };
  timer = window.setTimeout(drip, gaps[0] * 1000);
  amb = { stop: () => { window.clearTimeout(timer); try { sea.s.stop(); sea.lfo.stop(); } catch { /* already stopped */ } } };
}

export function stopAmbient() {
  amb?.stop();
  amb = null;
}

// ---- recorded clips (CC0, from Freesound; see README credits) ----
const clips: Record<string, Promise<AudioBuffer | null>> = {};

function loadClip(url: string) {
  if (!ctx) return Promise.resolve(null);
  clips[url] ??= fetch(url)
    .then((r) => r.arrayBuffer())
    .then((b) => ctx!.decodeAudioData(b))
    .catch(() => null);
  return clips[url];
}

const clipLast: Record<string, number> = {};
let vary = 0;

/** Play a recorded clip once (only when sound is on). Repeats within `gap`
 * seconds are skipped, and each play is pitched a little differently. */
export function playClip(url: string, volume = 0.9, opts: { rate?: number; gap?: number; late?: number } = {}) {
  if (!on || !ctx) return;
  if (ctx.state !== "running" && !inGesture()) return; // never queue (see play)
  const now = ctx.currentTime;
  if (now - (clipLast[url] ?? -9) < (opts.gap ?? 0.08)) return;
  clipLast[url] = now;
  const rate = (opts.rate ?? 1) * [1, 0.94, 1.06, 0.97, 1.03][vary++ % 5];
  const asked = performance.now();
  void Promise.all([loadClip(url), ctx.state === "running" ? null : ctx.resume()]).then(([buf]) => {
    if (!buf || !ctx || !out || !on || ctx.state !== "running") return;
    // a short effect that arrives too late no longer matches what it was for
    if (opts.late !== undefined && performance.now() - asked > opts.late) return;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.playbackRate.value = rate;
    const g = ctx.createGain();
    g.gain.value = volume;
    src.connect(g).connect(out);
    src.start();
  }, () => {});
}

export const CLIPS = { woo: "/sounds/ghost-woo.mp3", laugh: "/sounds/ghost-laugh.mp3" } as const;

/**
 * Sound was switched on earlier and the visitor just clicked a link on this
 * site to get here: try to start audio straight away. Browsers allow this right
 * after a same-site click; if they don't, we stay silent until the next click.
 */
export async function tryAutostart(): Promise<boolean> {
  enable();
  if (!ctx) return false;
  await Promise.race([ctx.resume(), new Promise((r) => setTimeout(r, 300))]);
  return ctx.state === "running";
}

// One Boo greeting ("wooo" + laugh) per page load, shared by every page.
let greeted = false;
/** `auto`: the arrival Boo (not one asked for by a click); like the blast, it's
 * skipped if the visitor has already clicked or pressed a key on this page. */
export function greetOnce(auto = false) {
  if (greeted || !on) return;
  greeted = true;
  if (!booThisLoad()) return; // only on a reload or a fresh visit, never between our own pages
  // on code pages, wait for the stamp intro to go so the sound lands with the blast
  afterIntro(() => {
    if (auto && interactedHere()) return;
    playClip(CLIPS.woo);
    window.setTimeout(() => playClip(CLIPS.laugh, 0.8), 1100);
  });
}
export const hasGreeted = () => greeted;
