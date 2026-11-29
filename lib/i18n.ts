// All the words on the 404 page, in plain everyday language, in English
// and Hindi. Each block that shows translated text sets its own `lang`.

export type Lang = "en" | "hi";
export const LANGS: { code: Lang; label: string }[] = [
  { code: "en", label: "English" },
  { code: "hi", label: "हिन्दी" },
];

type Split = { before: string; after: string };

export type Copy = {
  title: string;
  office: string;
  headline: string;
  explain: Split;
  home: string;
  searchLabel: string;
  searchPlaceholder: string;
  searchButton: string;
  heroStamp: string;
  postmark: (path: string, date: string) => string;
  greet: [string, string, string];
  listen: string;
  listenAgain: string;
  askHint: (code: number) => string;
  whisper: (place: string) => string;
  srWhisper: (place: string) => string;
  guessHigh: Split;
  guessLow: string;
  deliver: string;
  delivered: (place: string) => string;
  srDelivered: (place: string) => string;
  srReset: string;
  startOver: string;
  drawer: string;
  soundOff: string;
  soundOn: string;
  bestGuess: string;
  poolLabel: string;
  dragHint: string;
  routes: Record<string, string>;
  album: string;
  albumEmpty: string;
  albumClose: string;
  language: string;
  calmTide: string;
  postcard: string;
  postmasterStamp: string;
  yourLetter: string;
  guestbook: string;
  guestbookLine: string;
  guestbookSign: string;
  guestbookMine: string;
};

const en: Copy = {
  title: "Return to Sender · page not found",
  office: "Ghost Post Office",
  headline: "This page left a ghost behind.",
  explain: { before: "There's nothing at ", after: " anymore. The page moved, or it was never here. Not your fault." },
  home: "Take me home",
  searchLabel: "Find a page",
  searchPlaceholder: "home, stamps, about…",
  searchButton: "Search",
  heroStamp: "404 · Ghost Post Office",
  postmark: (path, date) => `RETURNED · ${path} · ${date}`,
  greet: [
    "Hi! My page moved and left me here. Can you help me find it?",
    "You're back! I remember you.",
    "Third time here! You get a star.",
  ],
  listen: "Ask the ghost",
  listenAgain: "Ask again",
  askHint: (c) => `Tap “Ask the ghost” below and I’ll tell you what ${c} means.`,
  whisper: (p) => `…I think it went to ${p}…`,
  srWhisper: (p) => `The ghost thinks it went to ${p}.`,
  guessHigh: { before: "I'm pretty sure it went to ", after: ". Shall we go?" },
  guessLow: "I'm not sure. Maybe one of these?",
  deliver: "Send the ghost home",
  delivered: (p) => `Here we go! Taking you to ${p}.`,
  srDelivered: (p) => `Sent. Taking you to ${p}.`,
  srReset: "The ghost is back.",
  startOver: "Start over",
  drawer: "Extras",
  soundOff: "Sound: off",
  soundOn: "Sound: on",
  bestGuess: "best guess",
  poolLabel: "Where did the page go?",
  dragHint: "Drag the ghost to a box, or pick one and press Send.",
  routes: { "/": "Home", "/#stamps": "Stamps", "/#about": "About" },
  album: "My stamps",
  albumEmpty: "No stamps yet.",
  albumClose: "Close",
  language: "Language",
  calmTide: "Less motion",
  postcard: "Download my stamp",
  postmasterStamp: "Regular",
  yourLetter: "Yours",
  guestbook: "Leave a note",
  guestbookLine: "Tap a word to change it. Notes stay on this device.",
  guestbookSign: "Save note",
  guestbookMine: "Your notes",
};

const hi: Copy = {
  ...en,
  title: "भेजने वाले को वापस · पेज नहीं मिला",
  office: "भूत डाकघर",
  headline: "यह पेज अपना भूत छोड़ गया।",
  explain: { before: "", after: " पर अब कुछ नहीं है। पेज कहीं और चला गया, या यहाँ कभी था ही नहीं। आपकी गलती नहीं है।" },
  home: "मुझे घर ले चलो",
  searchLabel: "पेज ढूँढें",
  searchPlaceholder: "घर, टिकटें, परिचय…",
  searchButton: "ढूँढें",
  greet: [
    "नमस्ते! मेरा पेज चला गया और मुझे यहीं छोड़ गया। उसे ढूँढने में मदद करेंगे?",
    "आप फिर आ गए! मुझे आप याद हैं।",
    "तीसरी बार! आपको एक सितारा मिला।",
  ],
  listen: "भूत से पूछिए",
  listenAgain: "फिर से पूछिए",
  askHint: (c) => `नीचे “भूत से पूछिए” दबाइए, मैं बताऊँगा कि ${c} का मतलब क्या है।`,
  whisper: (p) => `…मुझे लगता है वह ${p} पर गया…`,
  srWhisper: (p) => `भूत को लगता है वह ${p} पर गया।`,
  guessHigh: { before: "मुझे पूरा यकीन है वह ", after: " पर गया। चलें?" },
  guessLow: "पक्का नहीं पता। शायद इनमें से कोई?",
  deliver: "भूत को घर भेजिए",
  delivered: (p) => `चलो! आपको ${p} ले जा रहे हैं।`,
  srDelivered: (p) => `भेज दिया। आपको ${p} ले जा रहे हैं।`,
  srReset: "भूत वापस आ गया।",
  startOver: "फिर से शुरू करें",
  drawer: "और भी",
  soundOff: "आवाज़: बंद",
  soundOn: "आवाज़: चालू",
  bestGuess: "सबसे सही अंदाज़ा",
  poolLabel: "पेज कहाँ गया?",
  dragHint: "भूत को किसी डिब्बे तक खींचिए, या एक चुनकर भेजिए दबाइए।",
  routes: { "/": "घर", "/#stamps": "टिकटें", "/#about": "परिचय" },
  album: "मेरी टिकटें",
  albumEmpty: "अभी कोई टिकट नहीं।",
  albumClose: "बंद करें",
  language: "भाषा",
  calmTide: "कम हलचल",
  postcard: "मेरी टिकट डाउनलोड करें",
  postmasterStamp: "रोज़ के मेहमान",
  yourLetter: "आपकी",
  guestbook: "एक नोट छोड़िए",
  guestbookLine: "शब्द बदलने के लिए उस पर टैप करें। नोट इसी डिवाइस पर रहते हैं।",
  guestbookSign: "नोट सेव करें",
  guestbookMine: "आपके नोट",
};

export const COPY: Record<Lang, Copy> = { en, hi };
export { en };

export function routeTitle(c: Copy, href: string, fallback: string) {
  return c.routes[href] ?? fallback;
}
