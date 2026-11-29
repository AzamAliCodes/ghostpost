// Locked copy from the PRD's "Exact copy and UI states" table.
// Hindi and Tamil arrive in phase (d); every string lives here so they can.

export const en = {
  title: "Return to Shell · this page moved",
  office: "Tidepool Forwarding Office",
  headline: "This page moved shells.",
  explain: (path: string) => ({
    before: "Nothing lives at ",
    path,
    after: " anymore. The page moved, or it never lived here. You didn't do anything wrong.",
  }),
  home: "Take me home",
  searchLabel: "Look up an address",
  searchPlaceholder: "letters, stamps, about…",
  searchButton: "Look up",
  heroStamp: "404 · Tidepool Forwarding Office",
  postmark: (path: string, date: string) => `RETURNED · ${path} · ${date}`,
  inkwell: [
    "Oh. A letter for an empty shell. Hold it to your ear, it might know where they went.",
    "Back again? The office remembers everyone who gets lost here.",
    "Third time. You're practically staff now. Have a Postmaster stamp.",
  ],
  listen: "Hold the shell to your ear",
  whisper: (place: string) => `…moved to ${place}… moved to ${place}…`,
  guessHigh: (place: string) => ({ before: "The shell says ", place, after: ". I'd trust it." }),
  guessLow: "The shell is mumbling. Here are my best guesses.",
  deliver: "Deliver the letter",
  delivered: (place: string) => `Delivered! Taking you to ${place}.`,
  startOver: "Start over",
  drawer: "Counter drawer",
  soundOff: "Sound: off",
  soundOn: "Sound: on",
  // Screen-reader-only and small labels (from the UI states table)
  srBestGuess: "best guess",
  srOf: (i: number, n: number) => `${i} of ${n}`,
  srDelivered: (place: string) => `Delivered. Taking you to ${place}.`,
  srReset: "Letter back on the counter",
  envelopeTo: "To the crab who lived at",
  envelopeFrom: "Return to sender: Tidepool Forwarding Office",
  poolLabel: "Where should the letter go?",
  homeShell: "Home",
};

export type Copy = typeof en;
