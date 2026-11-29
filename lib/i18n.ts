// Locked copy from the PRD's "Exact copy and UI states" table, in English,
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
  inkwell: [string, string, string];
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
  envelopeTo: string;
  envelopeFrom: string;
  poolLabel: string;
  dragHint: string;
  routes: Record<string, string>;
  // drawer
  album: string;
  albumEmpty: string;
  albumClose: string;
  language: string;
  calmTide: string;
  postcard: string;
  postmasterStamp: string;
  deadLetters: string;
  yourLetter: string;
  guestbook: string;
  guestbookLine: string;
  guestbookSign: string;
  guestbookMine: string;
};

const en: Copy = {
  title: "Return to Shell · this page moved",
  office: "Tidepool Forwarding Office",
  headline: "This page moved shells.",
  explain: { before: "Nothing lives at ", after: " anymore. The page moved, or it never lived here. You didn't do anything wrong." },
  home: "Take me home",
  searchLabel: "Look up an address",
  searchPlaceholder: "letters, stamps, about…",
  searchButton: "Look up",
  heroStamp: "404 · Tidepool Forwarding Office",
  postmark: (path, date) => `RETURNED · ${path} · ${date}`,
  inkwell: [
    "Oh. A letter for an empty shell. Hold it to your ear, it might know where they went.",
    "Back again? The office remembers everyone who gets lost here.",
    "Third time. You're practically staff now. Have a Postmaster stamp.",
  ],
  listen: "Hold the shell to your ear",
  listenAgain: "Listen again",
  whisper: (p) => `…moved to ${p}… moved to ${p}…`,
  srWhisper: (p) => `The shell whispers: ${p}.`,
  guessHigh: { before: "The shell says ", after: ". I'd trust it." },
  guessLow: "The shell is mumbling. Here are my best guesses.",
  deliver: "Deliver the letter",
  delivered: (p) => `Delivered! Taking you to ${p}.`,
  srDelivered: (p) => `Delivered. Taking you to ${p}.`,
  srReset: "Letter back on the counter",
  startOver: "Start over",
  drawer: "Counter drawer",
  soundOff: "Sound: off",
  soundOn: "Sound: on",
  bestGuess: "best guess",
  envelopeTo: "To the crab who lived at",
  envelopeFrom: "Return to sender: Tidepool Forwarding Office",
  poolLabel: "Where should the letter go?",
  dragHint: "Drag the letter to a shell, or pick one and deliver.",
  routes: { "/": "Home", "/letters": "Letters", "/stamps": "Stamps", "/tide-chart": "Tide Chart", "/about": "About", "/contact": "Contact" },
  album: "Stamp album",
  albumEmpty: "No stamps yet.",
  albumClose: "Close the album",
  language: "Language",
  calmTide: "Calm tide",
  postcard: "Save my stamp",
  postmasterStamp: "Junior Postmaster",
  deadLetters: "Dead Letter Drawer",
  yourLetter: "Yours",
  guestbook: "Guestbook of the lost",
  guestbookLine: "Pin a note from the word tiles. It stays on this device.",
  guestbookSign: "Pin the note",
  guestbookMine: "Notes pinned here",
};

const hi: Copy = {
  ...en,
  title: "खोल में वापसी · यह पेज चला गया",
  office: "टाइडपूल फ़ॉरवर्डिंग दफ़्तर",
  headline: "यह पेज अपना खोल बदल चुका है।",
  explain: { before: "अब ", after: " पर कोई नहीं रहता। पेज कहीं और चला गया, या यहाँ कभी रहा ही नहीं। आपने कुछ गलत नहीं किया।" },
  home: "मुझे घर ले चलो",
  searchLabel: "पता खोजें",
  searchPlaceholder: "पत्र, टिकटें, परिचय…",
  searchButton: "खोजें",
  inkwell: [
    "अरे। एक खाली खोल के नाम चिट्ठी। इसे कान से लगाइए, शायद इसे पता हो कि वे कहाँ गए।",
    "फिर आ गए? यह दफ़्तर यहाँ खो जाने वाले हर किसी को याद रखता है।",
    "तीसरी बार। अब तो आप लगभग यहीं के कर्मचारी हैं। लीजिए, एक पोस्टमास्टर टिकट।",
  ],
  listen: "खोल को कान से लगाइए",
  listenAgain: "फिर से सुनिए",
  whisper: (p) => `…${p} में चले गए… ${p} में चले गए…`,
  srWhisper: (p) => `खोल फुसफुसाता है: ${p}।`,
  guessHigh: { before: "खोल कहता है ", after: "। मैं इस पर भरोसा करूँगी।" },
  guessLow: "खोल बुदबुदा रहा है। ये रहे मेरे सबसे अच्छे अनुमान।",
  deliver: "चिट्ठी पहुँचाइए",
  delivered: (p) => `पहुँच गई! आपको ${p} ले जा रहे हैं।`,
  srDelivered: (p) => `पहुँच गई। आपको ${p} ले जा रहे हैं।`,
  srReset: "चिट्ठी वापस काउंटर पर",
  startOver: "फिर से शुरू करें",
  drawer: "काउंटर की दराज़",
  soundOff: "आवाज़: बंद",
  soundOn: "आवाज़: चालू",
  bestGuess: "सबसे संभावित",
  poolLabel: "चिट्ठी कहाँ जाए?",
  dragHint: "चिट्ठी को किसी खोल तक खींचिए, या एक चुनकर पहुँचाइए।",
  routes: { "/": "घर", "/letters": "पत्र", "/stamps": "टिकटें", "/tide-chart": "ज्वार तालिका", "/about": "परिचय", "/contact": "संपर्क" },
  album: "टिकट एल्बम",
  albumEmpty: "अभी कोई टिकट नहीं।",
  albumClose: "एल्बम बंद करें",
  language: "भाषा",
  calmTide: "शांत ज्वार",
  postcard: "मेरा टिकट सहेजें",
  postmasterStamp: "जूनियर पोस्टमास्टर",
  deadLetters: "मृत चिट्ठियों की दराज़",
  yourLetter: "आपकी",
  guestbook: "खोए हुओं की आगंतुक पुस्तिका",
  guestbookLine: "शब्द-टाइलों से एक नोट लगाइए। यह इसी डिवाइस पर रहता है।",
  guestbookSign: "नोट लगाइए",
  guestbookMine: "यहाँ लगे नोट",
};

const ta: Copy = {
  ...en,
  title: "ஓட்டுக்குத் திரும்பு · இந்தப் பக்கம் இடம் மாறியது",
  office: "டைட்பூல் அஞ்சல் அலுவலகம்",
  headline: "இந்தப் பக்கம் வேறு ஓட்டுக்குக் குடிபெயர்ந்தது.",
  explain: { before: "", after: " இல் இப்போது யாரும் வசிக்கவில்லை. பக்கம் இடம் மாறிவிட்டது, அல்லது இங்கே ஒருபோதும் இருந்ததில்லை. நீங்கள் எந்தத் தவறும் செய்யவில்லை." },
  home: "முகப்புக்குச் செல்லுங்கள்",
  searchLabel: "முகவரியைத் தேடுங்கள்",
  searchPlaceholder: "கடிதங்கள், முத்திரைகள்…",
  searchButton: "தேடு",
  inkwell: [
    "ஓ. ஒரு வெற்று ஓட்டுக்கு ஒரு கடிதம். அதைக் காதில் வைத்துக் கேளுங்கள், அவர்கள் எங்கே போனார்கள் என்று அதற்குத் தெரிந்திருக்கலாம்.",
    "மீண்டும் வந்துவிட்டீர்களா? இங்கே வழி தவறும் ஒவ்வொருவரையும் இந்த அலுவலகம் நினைவில் வைத்திருக்கிறது.",
    "மூன்றாவது முறை. நீங்கள் இப்போது கிட்டத்தட்ட இங்கே பணியாளர்தான். இந்தாருங்கள், ஒரு அஞ்சல் அதிகாரி முத்திரை.",
  ],
  listen: "ஓட்டைக் காதில் வைத்துக் கேளுங்கள்",
  listenAgain: "மீண்டும் கேளுங்கள்",
  whisper: (p) => `…${p} பக்கத்துக்கு மாறியது… ${p} பக்கத்துக்கு மாறியது…`,
  srWhisper: (p) => `ஓடு கிசுகிசுக்கிறது: ${p}.`,
  guessHigh: { before: "ஓடு சொல்கிறது: ", after: ". நான் அதை நம்புவேன்." },
  guessLow: "ஓடு முணுமுணுக்கிறது. இவை என் சிறந்த ஊகங்கள்.",
  deliver: "கடிதத்தைச் சேர்ப்பியுங்கள்",
  delivered: (p) => `சேர்ந்தது! உங்களை ${p} பக்கத்துக்கு அழைத்துச் செல்கிறோம்.`,
  srDelivered: (p) => `சேர்ந்தது. உங்களை ${p} பக்கத்துக்கு அழைத்துச் செல்கிறோம்.`,
  srReset: "கடிதம் மீண்டும் கவுண்டரில்",
  startOver: "மீண்டும் தொடங்கு",
  drawer: "கவுண்டர் இழுப்பறை",
  soundOff: "ஒலி: நிறுத்தம்",
  soundOn: "ஒலி: இயக்கம்",
  bestGuess: "சிறந்த ஊகம்",
  poolLabel: "கடிதம் எங்கே போக வேண்டும்?",
  dragHint: "கடிதத்தை ஒரு ஓட்டுக்கு இழுங்கள், அல்லது ஒன்றைத் தேர்ந்து சேர்ப்பியுங்கள்.",
  routes: { "/": "முகப்பு", "/letters": "கடிதங்கள்", "/stamps": "முத்திரைகள்", "/tide-chart": "அலை அட்டவணை", "/about": "எங்களைப் பற்றி", "/contact": "தொடர்பு" },
  album: "முத்திரை ஆல்பம்",
  albumEmpty: "இன்னும் முத்திரைகள் இல்லை.",
  albumClose: "ஆல்பத்தை மூடு",
  language: "மொழி",
  calmTide: "அமைதியான அலை",
  postcard: "என் முத்திரையைச் சேமி",
  postmasterStamp: "இளநிலை அஞ்சல் அதிகாரி",
  deadLetters: "சேராத கடிதங்களின் இழுப்பறை",
  yourLetter: "உங்களுடையது",
  guestbook: "வழி தவறியவர்களின் வருகைப் பதிவேடு",
  guestbookLine: "சொல் ஓடுகளைக் கொண்டு ஒரு குறிப்பைப் பொருத்துங்கள். அது இந்தச் சாதனத்திலேயே இருக்கும்.",
  guestbookSign: "குறிப்பைப் பொருத்து",
  guestbookMine: "இங்கே பொருத்திய குறிப்புகள்",
};

export const COPY: Record<Lang, Copy> = { en, hi, ta };
export { en };

export function routeTitle(c: Copy, href: string, fallback: string) {
  return c.routes[href] ?? fallback;
}
