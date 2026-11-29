// All the words on the 404 page, in plain everyday language, in English,
// Hindi and Tamil. Each block that shows translated text sets its own `lang`.

export type Lang = "en" | "hi" | "ta";
export const LANGS: { code: Lang; label: string }[] = [
  { code: "en", label: "English" },
  { code: "hi", label: "हिन्दी" },
  { code: "ta", label: "தமிழ்" },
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
  searchPlaceholder: "letters, stamps, about…",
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
  routes: { "/": "Home", "/letters": "Letters", "/stamps": "Stamps", "/hours": "Hours", "/about": "About", "/contact": "Contact" },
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
  searchPlaceholder: "पत्र, टिकटें, परिचय…",
  searchButton: "ढूँढें",
  greet: [
    "नमस्ते! मेरा पेज चला गया और मुझे यहीं छोड़ गया। उसे ढूँढने में मदद करेंगे?",
    "आप फिर आ गए! मुझे आप याद हैं।",
    "तीसरी बार! आपको एक सितारा मिला।",
  ],
  listen: "भूत से पूछिए",
  listenAgain: "फिर से पूछिए",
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
  routes: { "/": "घर", "/letters": "पत्र", "/stamps": "टिकटें", "/hours": "समय", "/about": "परिचय", "/contact": "संपर्क" },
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

const ta: Copy = {
  ...en,
  title: "அனுப்பியவருக்கே திரும்பு · பக்கம் கிடைக்கவில்லை",
  office: "பேய் தபால் நிலையம்",
  headline: "இந்தப் பக்கம் ஒரு பேயை விட்டுச் சென்றது.",
  explain: { before: "", after: " இல் இப்போது எதுவும் இல்லை. பக்கம் வேறு இடத்துக்குப் போனது, அல்லது இங்கே இருந்ததே இல்லை. உங்கள் தவறு இல்லை." },
  home: "முகப்புக்குப் போ",
  searchLabel: "பக்கத்தைத் தேடு",
  searchPlaceholder: "கடிதங்கள், முத்திரைகள்…",
  searchButton: "தேடு",
  greet: [
    "வணக்கம்! என் பக்கம் என்னை இங்கே விட்டுவிட்டுப் போய்விட்டது. அதைக் கண்டுபிடிக்க உதவுவீர்களா?",
    "மீண்டும் வந்துவிட்டீர்கள்! உங்களை எனக்கு நினைவிருக்கிறது.",
    "மூன்றாவது முறை! உங்களுக்கு ஒரு நட்சத்திரம்.",
  ],
  listen: "பேயிடம் கேள்",
  listenAgain: "மீண்டும் கேள்",
  whisper: (p) => `…அது ${p} பக்கத்துக்குப் போனது என்று நினைக்கிறேன்…`,
  srWhisper: (p) => `அது ${p} பக்கத்துக்குப் போனது என்று பேய் நினைக்கிறது.`,
  guessHigh: { before: "அது ", after: " பக்கத்துக்குத்தான் போனது. போகலாமா?" },
  guessLow: "சரியாகத் தெரியவில்லை. இவற்றில் ஒன்றாக இருக்கலாம்?",
  deliver: "பேயை வீட்டுக்கு அனுப்பு",
  delivered: (p) => `போகலாம்! உங்களை ${p} பக்கத்துக்கு அழைத்துச் செல்கிறோம்.`,
  srDelivered: (p) => `அனுப்பியாச்சு. உங்களை ${p} பக்கத்துக்கு அழைத்துச் செல்கிறோம்.`,
  srReset: "பேய் திரும்பி வந்தது.",
  startOver: "மீண்டும் தொடங்கு",
  drawer: "மேலும்",
  soundOff: "ஒலி: இல்லை",
  soundOn: "ஒலி: உண்டு",
  bestGuess: "சிறந்த ஊகம்",
  poolLabel: "பக்கம் எங்கே போனது?",
  dragHint: "பேயை ஒரு பெட்டிக்கு இழுங்கள், அல்லது ஒன்றைத் தேர்ந்து அனுப்பு அழுத்துங்கள்.",
  routes: { "/": "முகப்பு", "/letters": "கடிதங்கள்", "/stamps": "முத்திரைகள்", "/hours": "நேரம்", "/about": "எங்களைப் பற்றி", "/contact": "தொடர்பு" },
  album: "என் முத்திரைகள்",
  albumEmpty: "இன்னும் முத்திரைகள் இல்லை.",
  albumClose: "மூடு",
  language: "மொழி",
  calmTide: "குறைந்த அசைவு",
  postcard: "என் முத்திரையைப் பதிவிறக்கு",
  postmasterStamp: "வழக்கமான விருந்தினர்",
  yourLetter: "உங்களுடையது",
  guestbook: "ஒரு குறிப்பு விடுங்கள்",
  guestbookLine: "சொல்லை மாற்ற அதைத் தட்டுங்கள். குறிப்புகள் இந்தச் சாதனத்திலேயே இருக்கும்.",
  guestbookSign: "குறிப்பைச் சேமி",
  guestbookMine: "உங்கள் குறிப்புகள்",
};

export const COPY: Record<Lang, Copy> = { en, hi, ta };
export { en };

export function routeTitle(c: Copy, href: string, fallback: string) {
  return c.routes[href] ?? fallback;
}
