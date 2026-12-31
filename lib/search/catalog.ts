import type { SearchItem } from "@/types/search";

export interface CatalogItem {
  id: string;
  title: string;
  subtitle: string;
  label: string;
  url: string;
  type: string;
  icon?: string;
  color?: string;
  keywords: string[];
}

export const PLATFORM_SEARCH_CATALOG: CatalogItem[] = [
  // --- ONLINE TOOLS ---
  {
    id: "tool-age",
    title: "বয়স ক্যালকুলেটর",
    subtitle: "সঠিক বয়স, মাস, দিন, ঘণ্টা ও পরবর্তী জন্মদিনের নিখুঁত হিসাব",
    label: "টুলস",
    url: "/tools/age-calculator",
    type: "tool",
    icon: "calendar",
    color: "blue",
    keywords: [
      "বয়স", "ক্যালকুলেটর", "জন্ম তারিখ", "জন্মদিন", "বয়স নির্ণয়", "বয়স গণক",
      "age", "calculator", "boyos", "calc", "birthday", "birth date", "jonmodin", "age calculator"
    ],
  },
  {
    id: "tool-tax",
    title: "আয়কর ও ভ্যাট ক্যালকুলেটর",
    subtitle: "আনুমানিক আয়কর ও ভ্যাট হিসাব (এনবিআর রেট যাচাই-অপেক্ষমাণ)",
    label: "টুলস",
    url: "/tools/tax-vat-calculator",
    type: "tool",
    icon: "calculator",
    color: "emerald",
    keywords: [
      "আয়কর", "ভ্যাট", "কর", "ট্যাক্স", "এনবিআর", "রিটার্ন", "কর গণক", "ট্যাক্স ক্যালকুলেটর",
      "tax", "vat", "income tax", "nbr", "aykor", "tax calculator", "vat calculator"
    ],
  },
  {
    id: "tool-resizer",
    title: "ছবি ও স্বাক্ষর রিসাইজার",
    subtitle: "সরকারি চাকরি ও ভর্তির নির্ধারিত ৩০০×৩০০ পিক্সেল ছবি ও স্বাক্ষর রূপান্তর",
    label: "টুলস",
    url: "/tools/image-resizer",
    type: "tool",
    icon: "photo",
    color: "purple",
    keywords: [
      "ছবি রিসাইজার", "স্বাক্ষর", "৩০০x৩০০", "চাকরি ছবি", "ফটো রিসাইজ", "ইমেজ রিসাইজার",
      "image resizer", "photo resizer", "resize", "300x300", "signature", "chobi resize", "shakkhor"
    ],
  },
  {
    id: "tool-speed",
    title: "ইন্টারনেট স্পিড টেস্ট",
    subtitle: "রিয়েল-টাইম ব্যান্ডউইথ ডাউনলোড ও আপলোড স্পিড পরীক্ষা",
    label: "টুলস",
    url: "/tools/internet-speed-test",
    type: "tool",
    icon: "wifi",
    color: "amber",
    keywords: [
      "ইন্টারনেট স্পিড", "স্পিড টেস্ট", "নেট গতি", "ব্যান্ডউইথ", "এমবিপিএস",
      "speed test", "internet speed", "net speed", "bandwidth", "mbps", "ping"
    ],
  },
  {
    id: "tool-password",
    title: "পাসওয়ার্ড জেনারেটর",
    subtitle: "শক্তিশালী ও নিরাপদ পাসওয়ার্ড তাৎক্ষণিক তৈরি করুন",
    label: "টুলস",
    url: "/tools/password-generator",
    type: "tool",
    icon: "key",
    color: "rose",
    keywords: [
      "পাসওয়ার্ড", "পাসওয়ার্ড জেনারেটর", "নিরাপদ পাসওয়ার্ড", "সিকিউরিটি",
      "password", "password generator", "strong password", "security", "pass"
    ],
  },
  {
    id: "tool-percentage",
    title: "শতকরা ক্যালকুলেটর",
    subtitle: "যেকোনো সংখ্যার শতকরা, বৃদ্ধি ও হ্রাসের সহজ হিসাব",
    label: "টুলস",
    url: "/tools/percentage-calculator",
    type: "tool",
    icon: "calculator",
    color: "indigo",
    keywords: [
      "শতকরা", "পার্সেন্টেজ", "শতাংশ", "শতকরা হিসাব",
      "percentage", "percent", "shotkora", "percentage calculator"
    ],
  },
  {
    id: "tool-qrcode",
    title: "কিউআর কোড জেনারেটর",
    subtitle: "যেকোনো টেক্সট বা লিংকের জন্য কাস্টম QR কোড তৈরি করুন",
    label: "টুলস",
    url: "/tools/qrcode-generator",
    type: "tool",
    icon: "qr-code",
    color: "cyan",
    keywords: [
      "কিউআর কোড", "বারকোড", "কিউআর জেনারেটর", "লিংক কিউআর",
      "qr code", "qr", "qrcode generator", "barcode"
    ],
  },
  {
    id: "tool-word-count",
    title: "শব্দ ও অক্ষর কাউন্টার",
    subtitle: "বাংলা ও ইংরেজি অনুচ্ছেদের শব্দ, অক্ষর ও পড়ার সময় গণনা",
    label: "টুলস",
    url: "/tools/word-and-character-counter",
    type: "tool",
    icon: "document-text",
    color: "teal",
    keywords: [
      "শব্দ গণক", "অক্ষর গণক", "ওয়ার্ড কাউন্টার", "প্যারাগ্রাফ কাউন্ট",
      "word counter", "character counter", "word count", "shobdo gonona"
    ],
  },
  {
    id: "tool-writing",
    title: "বাংলা টাইপিং অনুশীলন",
    subtitle: "বাংলা কিবোর্ডে দ্রুত ও নির্ভুল টাইপিং শেখার অনলাইন প্ল্যাটফর্ম",
    label: "টুলস",
    url: "/tools/writing-practice",
    type: "tool",
    icon: "keyboard",
    color: "sky",
    keywords: [
      "টাইপিং", "বাংলা টাইপিং", "অনুশীলন", "অভ্র", "বিজয়", "কিবোর্ড",
      "bangla typing", "typing practice", "typing test", "avro typing", "bijoy typing"
    ],
  },
  {
    id: "tool-zodiac",
    title: "রাশিফল ও রাশি ক্যালকুলেটর",
    subtitle: "জন্ম তারিখ অনুযায়ী আপনার রাশি ও রাশিফল জানুন",
    label: "টুলস",
    url: "/tools/zodiac-calculator",
    type: "tool",
    icon: "sparkles",
    color: "violet",
    keywords: [
      "রাশি", "রাশিফল", "রাশি ক্যালকুলেটর", "ভাগ্য", "জ্যোতিষ",
      "zodiac", "rashi", "rashifol", "horoscope", "zodiac calculator"
    ],
  },
  {
    id: "tool-ai-checker",
    title: "এআই কন্টেন্ট চেকার",
    subtitle: "যেকোনো লেখা মানুষের লেখা না কি এআই দিয়ে তৈরি তা যাচাই করুন",
    label: "টুলস",
    url: "/tools/ai-content-checker",
    type: "tool",
    icon: "sparkles",
    color: "violet",
    keywords: [
      "এআই চেকার", "এআই কন্টেন্ট চেকার", "লেখা যাচাই",
      "ai checker", "ai content checker", "ai detector", "gpt detector", "ai lekha"
    ],
  },
  {
    id: "tool-pdf",
    title: "পিডিএফ এডিটর ও কনভার্টার",
    subtitle: "ব্রাউজারেই দ্রুত পিডিএফ ফাইল সম্পাদনা, একত্রীকরণ ও রূপান্তর",
    label: "টুলস",
    url: "/pdf-editor",
    type: "tool",
    icon: "document",
    color: "red",
    keywords: [
      "পিডিএফ", "পিডিএফ এডিটর", "মার্জ", "কনভার্ট", "পিডিএফ সাইজ",
      "pdf editor", "pdf merge", "pdf", "edit pdf"
    ],
  },

  // --- CONVERTERS ---
  {
    id: "converter-area",
    title: "জমি ও ক্ষেত্রফল পরিমাপ",
    subtitle: "শতক, কাঠা, বিঘা, একর ও বর্গফুটের সঠিক পরিমাপ ও রূপান্তর",
    label: "কনভার্টার",
    url: "/converter/area",
    type: "converter",
    icon: "calculator",
    color: "emerald",
    keywords: [
      "জমি", "পরিমাপ", "শতক", "কাঠা", "বিঘা", "একর", "ভূমি পরিমাপ", "ক্ষেত্রফল", "দলিল",
      "land", "measurement", "area converter", "jomi", "shotok", "katha", "bigha", "ekor", "bhumi"
    ],
  },
  {
    id: "converter-currency",
    title: "লাইভ মুদ্রা কনভার্টার",
    subtitle: "ডলার, ইউরো, রিয়াল, পাউন্ড ও টাকার রিয়েল-টাইম বিনিময় হার",
    label: "কনভার্টার",
    url: "/converter/currency",
    type: "converter",
    icon: "banknotes",
    color: "emerald",
    keywords: [
      "মুদ্রা", "কারেন্সি", "ডলার", "টাকা", "ইউরো", "রিয়াল", "দিরহাম", "পাউন্ড", "রূপান্তর",
      "currency", "currency converter", "dollar", "euro", "taka", "forex", "mudra", "exchange"
    ],
  },
  {
    id: "converter-number-word",
    title: "সংখ্যা থেকে কথায় কনভার্টার",
    subtitle: "যেকোনো সংখ্যাকে বাংলা ও ইংরেজি কথায় রূপান্তর করুন",
    label: "কনভার্টার",
    url: "/converter/number-to-word",
    type: "converter",
    icon: "document-text",
    color: "indigo",
    keywords: [
      "সংখ্যা থেকে কথায়", "কথায় লিখুন", "টাকার অংক কথায়", "চেকের অংক",
      "number to word", "kothay lekha", "shongkha", "cheque amount"
    ],
  },
  {
    id: "converter-unit",
    title: "দৈর্ঘ্য ও একক কনভার্টার (Unit Converter)",
    subtitle: "মিটার, কিলোমিটার, ফুট, ইঞ্চি ও দৈনন্দিন এককের রূপান্তর",
    label: "কনভার্টার",
    url: "/converter/length",
    type: "converter",
    icon: "arrows-right-left",
    color: "blue",
    keywords: [
      "একক", "রূপান্তর", "ইউনিট", "মিটার", "কেজি", "লিটার", "ইঞ্চি",
      "unit converter", "unit", "rupantor", "measurement converter", "ekok"
    ],
  },
  {
    id: "converter-length",
    title: "দৈর্ঘ্য ও দূরত্ব কনভার্টার",
    subtitle: "মিটার, কিলোমিটার, মাইল, ফুট, ইঞ্চি ও গজের নিখুঁত রূপান্তর",
    label: "কনভার্টার",
    url: "/converter/length",
    type: "converter",
    icon: "arrows-right-left",
    color: "blue",
    keywords: ["দৈর্ঘ্য", "দূরত্ব", "মিটার", "ফুট", "ইঞ্চি", "মাইল", "length converter", "meter", "foot", "inch"],
  },
  {
    id: "converter-weight",
    title: "ওজন ও ভর কনভার্টার",
    subtitle: "কেজি, গ্রাম, মণ, সের, পাউন্ড ও আউন্সের হিসাব রূপান্তর",
    label: "কনভার্টার",
    url: "/converter/weight",
    type: "converter",
    icon: "scale",
    color: "amber",
    keywords: ["ওজন", "ভর", "কেজি", "গ্রাম", "মণ", "সের", "পাউন্ড", "weight converter", "kg", "gram", "mon", "pound"],
  },
  {
    id: "converter-temp",
    title: "তাপমাত্রা কনভার্টার",
    subtitle: "সেলসিয়াস, ফারেনহাইট ও কেলভিনের রিয়েল-টাইম তাপমাত্রা রূপান্তর",
    label: "কনভার্টার",
    url: "/converter/temperature",
    type: "converter",
    icon: "sun",
    color: "orange",
    keywords: ["তাপমাত্রা", "সেলসিয়াস", "ফারেনহাইট", "কেলভিন", "temperature converter", "celsius", "fahrenheit"],
  },
  {
    id: "converter-storage",
    title: "ডিজিটাল স্টোরেজ ও ডাটা কনভার্টার",
    subtitle: "বাইট, কেবি, এমবি, জিবি ও টিবি ডাটা কনভার্টার",
    label: "কনভার্টার",
    url: "/converter/data",
    type: "converter",
    icon: "server",
    color: "cyan",
    keywords: ["স্টোরেজ", "ডাটা", "এমবি", "জিবি", "টিবি", "কেবি", "digital storage", "data converter", "mb", "gb", "tb", "storage converter"],
  },
  {
    id: "converter-land",
    title: "জমি পরিমাপ কনভার্টার",
    subtitle: "শতক, কাঠা, বিঘা, একর, কড়া ও গণ্ডা জমির হিসাব",
    label: "কনভার্টার",
    url: "/converter/land",
    type: "converter",
    icon: "calculator",
    color: "emerald",
    keywords: ["জমি", "জমির হিসাব", "শতক", "কাঠা", "বিঘা", "একর", "land converter", "jomi map", "shotok to katha", "katha to bigha"],
  },
  {
    id: "converter-volume",
    title: "আয়তন ও তরল কনভার্টার",
    subtitle: "লিটার, মিলিলিটার, গ্যালন, কাপ ও কিউবিক মিটার রূপান্তর",
    label: "কনভার্টার",
    url: "/converter/volume",
    type: "converter",
    icon: "beaker",
    color: "cyan",
    keywords: ["আয়তন", "লিটার", "মিলিলিটার", "গ্যালন", "volume converter", "liter", "ml", "gallon", "ayoton"],
  },
  {
    id: "converter-speed",
    title: "গতি কনভার্টার (Speed Converter)",
    subtitle: "কিমি/ঘণ্টা, মাইল/ঘণ্টা, মিটার/সেকেন্ড ও নট রূপান্তর",
    label: "কনভার্টার",
    url: "/converter/speed",
    type: "converter",
    icon: "bolt",
    color: "amber",
    keywords: ["গতি", "স্পিড", "কিমি", "মাইল", "speed converter", "kmh", "mph", "goti"],
  },
  {
    id: "converter-energy",
    title: "শক্তি ও এনার্জি কনভার্টার",
    subtitle: "জুল, ক্যালোরি, কিলোওয়াট-ঘণ্টা ও বিটিইউ রূপান্তর",
    label: "কনভার্টার",
    url: "/converter/energy",
    type: "converter",
    icon: "bolt",
    color: "orange",
    keywords: ["শক্তি", "এনার্জি", "জুল", "ক্যালোরি", "কিলোওয়াট", "energy converter", "joule", "calorie", "kwh", "shokti"],
  },
  {
    id: "converter-document",
    title: "ডকুমেন্ট কনভার্টার",
    subtitle: "ডকুমেন্ট ও ফাইল ফরম্যাট রূপান্তর করার সহজ টুল",
    label: "কনভার্টার",
    url: "/converter/document",
    type: "converter",
    icon: "document",
    color: "blue",
    keywords: ["ডকুমেন্ট", "ফাইল কনভার্টার", "পিডিএফ", "document converter", "doc converter", "file convert"],
  },
  {
    id: "converter-file-data",
    title: "ফাইল ও ডাটা কনভার্টার",
    subtitle: "বিভিন্ন ফাইল সাইজ ও ডাটা ইউনিট রূপান্তর করুন",
    label: "কনভার্টার",
    url: "/converter/file-data",
    type: "converter",
    icon: "server",
    color: "indigo",
    keywords: ["ফাইল সাইজ", "ডাটা ইউনিট", "file data converter", "kb mb gb", "file size"],
  },
  {
    id: "converter-image",
    title: "ইমেজ কনভার্টার",
    subtitle: "JPG, PNG, WebP ছবির ফরম্যাট ব্রাউজারেই রূপান্তর করুন",
    label: "কনভার্টার",
    url: "/converter/image",
    type: "converter",
    icon: "photo",
    color: "purple",
    keywords: ["ছবি কনভার্টার", "ইমেজ কনভার্টার", "জেপিজি", "পিএনজি", "image converter", "jpg to png", "webp converter", "chobi convert"],
  },
  {
    id: "converter-media",
    title: "মিডিয়া (অডিও/ভিডিও) কনভার্টার",
    subtitle: "ব্রাউজারে অডিও ও ভিডিও ফরম্যাট রূপান্তর টুল",
    label: "কনভার্টার",
    url: "/converter/media",
    type: "converter",
    icon: "film",
    color: "rose",
    keywords: ["অডিও কনভার্টার", "ভিডিও কনভার্টার", "মিডিয়া কনভার্টার", "mp3", "mp4", "media converter", "audio converter", "video converter"],
  },
  {
    id: "converter-time",
    title: "সময় কনভার্টার",
    subtitle: "সেকেন্ড, মিনিট, ঘণ্টা, দিন ও সপ্তাহের সময় গণনা রূপান্তর",
    label: "কনভার্টার",
    url: "/converter/time",
    type: "converter",
    icon: "clock",
    color: "slate",
    keywords: ["সময় রূপান্তর", "ঘণ্টা", "মিনিট", "সেকেন্ড", "time converter", "hour", "minute", "second"],
  },
  {
    id: "converter-adarshalipi",
    title: "আদর্শলিপি ও বাংলা বর্ণমালা",
    subtitle: "বাংলা স্বরবর্ণ, ব্যঞ্জনবর্ণ ও যুক্তবর্ণের ইন্টারঅ্যাক্টিভ পাঠশালা",
    label: "কনভার্টার",
    url: "/converter/adarshalipi",
    type: "converter",
    icon: "book-open",
    color: "pink",
    keywords: ["আদর্শলিপি", "বর্ণমালা", "স্বরবর্ণ", "ব্যঞ্জনবর্ণ", "যুক্তবর্ণ", "adarshalipi", "bangla alphabet", "bornomala"],
  },

  // --- CORE SERVICES & REFERENCE SECTIONS ---
  {
    id: "service-emergency",
    title: "জরুরি পুলিশ স্টেশন ও হটলাইন",
    subtitle: "সারা বাংলাদেশের পুলিশ স্টেশনের জরুরি যোগাযোগ নম্বর",
    label: "জরুরি সেবা",
    url: "/contact/police",
    type: "contact",
    icon: "phone",
    color: "red",
    keywords: [
      "999", "৯৯৯", "জরুরি", "সেবা", "পুলিশ", "অ্যাম্বুলেন্স", "ফায়ার সার্ভিস", "হটলাইন", "জরুরি নম্বর",
      "emergency", "hotline", "police", "ambulance", "fire service", "333", "৩৩৩", "১০৯", "109", "16122"
    ],
  },
  {
    id: "service-calendar",
    title: "বাংলা ক্যালেন্ডার ও পঞ্জিকা",
    subtitle: "বঙ্গাব্দ ১৪৩২ আজকের বাংলা তারিখ, ঋতু ও সরকারি ছুটির দিনপঞ্জি",
    label: "ক্যালেন্ডার",
    url: "/bangla/calendar",
    type: "calendar",
    icon: "calendar",
    color: "red",
    keywords: [
      "বাংলা ক্যালেন্ডার", "পঞ্জিকা", "আজকের বাংলা তারিখ", "তারিখ", "বঙ্গাব্দ", "১৪৩২",
      "bangla calendar", "bengali calendar", "ponjika", "bangla date today", "tarikh"
    ],
  },
  {
    id: "service-holiday",
    title: "সরকারি ও ঐচ্ছিক ছুটির তালিকা",
    subtitle: "২০২৬ সালের সকল সরকারি, জাতীয় ও ধর্মীয় ছুটির অনুমোদিত তালিকা",
    label: "ছুটির দিন",
    url: "/bangla/holiday",
    type: "holiday",
    icon: "calendar",
    color: "amber",
    keywords: [
      "ছুটি", "ছুটির তালিকা", "সরকারি ছুটি", "ঈদের ছুটি", "পূজার ছুটি", "২০২৬ ছুটি",
      "holiday", "govt holiday", "chuti", "holiday list", "public holiday"
    ],
  },
  {
    id: "service-country",
    title: "আন্তর্জাতিক দেশ পরিচিতি",
    subtitle: "বিশ্বের ১৯৫+ দেশের রাজধানী, জনসংখ্যা, আয়তন, মুদ্রা ও পতাকা",
    label: "আন্তর্জাতিক",
    url: "/international/all-country",
    type: "country",
    icon: "globe",
    color: "blue",
    keywords: [
      "দেশ", "আন্তর্জাতিক", "বিশ্বের দেশ", "রাজধানী", "জনসংখ্যা", "পতাকা",
      "country", "all country", "international country", "world countries", "capital", "desh"
    ],
  },
  {
    id: "service-dialing",
    title: "আন্তর্জাতিক ডায়ালিং কোড",
    subtitle: "বিশ্বের সকল দেশের আন্তর্জাতিক টেলিফোন ও কান্ট্রি ডায়ালিং কোড",
    label: "আন্তর্জাতিক",
    url: "/international/calling-codes",
    type: "dialing_code",
    icon: "phone",
    color: "indigo",
    keywords: [
      "ডায়ালিং কোড", "কান্ট্রি কোড", "ফোন কোড", "আন্তর্জাতিক কল", "+880",
      "dialing code", "country code", "calling code", "calling codes", "phone code"
    ],
  },
  {
    id: "service-world-clock",
    title: "বিশ্ব সময় ও লাইভ টাইম জোন",
    subtitle: "লন্ডন, নিউইয়র্ক, দুবাই, টোকিওসহ বিশ্বের প্রতিটি শহরের লাইভ সময়",
    label: "আন্তর্জাতিক",
    url: "/international/world-clock",
    type: "world_clock",
    icon: "clock",
    color: "slate",
    keywords: [
      "বিশ্ব সময়", "ঘড়ি", "টাইম জোন", "লন্ডন সময়", "দুবাই সময়", "নিউইয়র্ক সময়",
      "world clock", "time zone", "live time", "time in", "shomoy"
    ],
  },
  {
    id: "service-forex",
    title: "বৈদেশিক মুদ্রা ও ক্রিপ্টো রেট",
    subtitle: "ডলার, ইউরো, রিয়াল ও ক্রিপ্টোকারেন্সির লাইভ বিনিময় হার",
    label: "আন্তর্জাতিক",
    url: "/international/crypto-forex",
    type: "forex",
    icon: "banknotes",
    color: "emerald",
    keywords: [
      "ফরেক্স", "মুদ্রার রেট", "ডলারের দাম", "ডলার রেট", "রিয়াল রেট", "কারেন্সি এক্সচেঞ্জ", "ক্রিপ্টো",
      "forex", "crypto", "dollar rate", "currency exchange", "live forex rate", "taka rate"
    ],
  },
  {
    id: "service-signs",
    title: "সকল ট্রাফিক সাইন ও রোড চিহ্ন",
    subtitle: "বাংলাদেশের ট্রাফিক সাইন, সতর্কীকরণ ও জরুরি চিহ্নের সচিত্র নির্দেশিকা",
    label: "সাইন ও চিহ্ন",
    url: "/signs/all",
    type: "sign",
    icon: "hand-raised",
    color: "teal",
    keywords: [
      "ট্রাফিক সাইন", "রোড চিহ্ন", "সাইন", "চিহ্ন", "রাস্তার চিহ্ন",
      "traffic sign", "road sign", "signs", "traffic chinho"
    ],
  },
  {
    id: "service-fire",
    title: "ফায়ার সার্ভিস যোগাযোগ নম্বর",
    subtitle: "সারা বাংলাদেশের ফায়ার সার্ভিস ও সিভিল ডিফেন্স স্টেশনের নম্বর",
    label: "জরুরি সেবা",
    url: "/contact/fire-service",
    type: "contact",
    icon: "phone",
    color: "red",
    keywords: ["ফায়ার সার্ভিস", "অগ্নিনির্বাপণ", "দমকল", "fire service", "domkol", "fire station"],
  },
  {
    id: "service-intro-bd",
    title: "বাংলাদেশের পরিচিতি",
    subtitle: "বাংলাদেশের ভৌগোলিক অবস্থান, প্রশাসন, সংস্কৃতি ও মৌলিক পরিচিতি",
    label: "বাংলাদেশ",
    url: "/bangladesh/introduction",
    type: "introduction",
    icon: "book-open",
    color: "emerald",
    keywords: ["বাংলাদেশ পরিচিতি", "বাংলাদেশ", "সংস্কৃতি", "প্রশাসন", "bangladesh introduction", "bangladesh porichiti"],
  },
  {
    id: "service-community",
    title: "কমিউনিটি ফোরাম",
    subtitle: "তথ্যবক্স কমিউনিটির প্রশ্নোত্তর, নিবন্ধ ও আলোচনা",
    label: "কমিউনিটি",
    url: "/community",
    type: "community",
    icon: "users",
    color: "blue",
    keywords: ["কমিউনিটি", "ফোরাম", "প্রশ্নোত্তর", "আলোচনা", "community", "forum", "discussion", "proshno"],
  },
  {
    id: "service-community-article",
    title: "কমিউনিটি আর্টিকেল",
    subtitle: "পাঠক ও লেখকদের প্রকাশিত বাংলা প্রবন্ধ ও গাইড",
    label: "কমিউনিটি",
    url: "/community/article",
    type: "article",
    icon: "document-text",
    color: "teal",
    keywords: ["আর্টিকেল", "প্রবন্ধ", "লেখা", "ব্লগ", "article", "community article", "blog", "probondho", "lekha"],
  },
  {
    id: "service-community-question",
    title: "কমিউনিটি প্রশ্নোত্তর",
    subtitle: "প্রশ্ন করুন এবং অভিজ্ঞদের কাছ থেকে উত্তর জানুন",
    label: "কমিউনিটি",
    url: "/community/question",
    type: "question",
    icon: "question-mark-circle",
    color: "indigo",
    keywords: ["প্রশ্ন", "উত্তর", "প্রশ্নোত্তর", "সাহায্য", "question", "answer", "qna", "proshno", "uttor"],
  },
  {
    id: "service-services",
    title: "সকল সেবা (Services)",
    subtitle: "তথ্যবক্সের সকল টুলস, কনভার্টার ও তথ্যসেবার তালিকা",
    label: "সেবা",
    url: "/services",
    type: "service",
    icon: "squares-2x2",
    color: "blue",
    keywords: ["সকল সেবা", "সেবা", "টুলস তালিকা", "services", "all services", "shokol sheba"],
  },
  {
    id: "service-about",
    title: "আমাদের সম্পর্কে (About Us)",
    subtitle: "তথ্যবক্সের লক্ষ্য, পরিচিতি ও কার্যক্রম সম্পর্কে জানুন",
    label: "তথ্যবক্স",
    url: "/about-us",
    type: "service",
    icon: "information-circle",
    color: "slate",
    keywords: ["আমাদের সম্পর্কে", "পরিচিতি", "তথ্যবক্স", "about us", "about", "amader shomporke", "totthobox"],
  },
  {
    id: "service-contact-us",
    title: "যোগাযোগ করুন (Contact Us)",
    subtitle: "মতামত, সংশোধনী বা যেকোনো প্রয়োজনে আমাদের সাথে যোগাযোগ করুন",
    label: "তথ্যবক্স",
    url: "/contact-us",
    type: "service",
    icon: "envelope",
    color: "slate",
    keywords: ["যোগাযোগ", "মতামত", "ইমেইল", "সাপোর্ট", "contact us", "contact", "jogajog", "support"],
  },
  {
    id: "service-authors",
    title: "লেখক ও অবদানকারী",
    subtitle: "তথ্যবক্সের লেখক, সম্পাদক ও অবদানকারীদের তালিকা",
    label: "তথ্যবক্স",
    url: "/authors",
    type: "service",
    icon: "users",
    color: "slate",
    keywords: ["লেখক", "সম্পাদক", "অবদানকারী", "authors", "contributors", "lekhok"],
  },
  {
    id: "service-islam-basic",
    title: "ইসলামিক মৌলিক জ্ঞান ও আকীদা",
    subtitle: "কালেমা, ঈমান, সালাত, সাওম, যাকাত ও হজের নির্ভরযোগ্য সারসংক্ষেপ",
    label: "ইসলাম",
    url: "/islam/basic",
    type: "islam",
    icon: "moon",
    color: "emerald",
    keywords: ["ইসলাম", "কালেমা", "নামাজ", "রোজা", "হজ", "যাকাত", "কুরআন", "islam", "namaz", "roza", "quran", "hadith"],
  },
  {
    id: "service-islam-dua",
    title: "দৈনন্দিন প্রয়োজনীয় দোয়া ও মোনাজাত",
    subtitle: "কুরআন ও সহীহ হাদিসভিত্তিক প্রতিদিনের প্রয়োজনীয় দোয়ার অর্থ ও উচ্চারণ",
    label: "দোয়া",
    url: "/islam/dowan",
    type: "dowa",
    icon: "heart",
    color: "emerald",
    keywords: ["দোয়া", "মোনাজাত", "প্রতিদিনের দোয়া", "dua", "dowa", "monajat", "islamic dua"],
  },
  {
    id: "service-tourism",
    title: "বাংলাদেশের দর্শনীয় স্থান ও পর্যটন গাইড",
    subtitle: "কক্সবাজার, সুন্দরবন, সাজেকসহ ৬৪ জেলার জনপ্রিয় পর্যটন কেন্দ্রের বিস্তারিত তথ্য",
    label: "পর্যটন",
    url: "/bangladesh/tourism",
    type: "tourism",
    icon: "map-pin",
    color: "sky",
    keywords: ["পর্যটন", "ভ্রমণ", "দর্শনীয় স্থান", "কক্সবাজার", "সাজেক", "সুন্দরবন", "tourism", "tourist spots", "travel", "vromon"],
  },
  {
    id: "service-history",
    title: "বাংলাদেশের ইতিহাস ও ঐতিহ্য",
    subtitle: "প্রাচীন বাংলা, ১৯৪৭, ১৯৫২ ভাষা আন্দোলন ও ১৯৭১ মহান মুক্তিযুদ্ধের ইতিহাস",
    label: "ইতিহাস",
    url: "/bangladesh/history",
    type: "history",
    icon: "book-open",
    color: "amber",
    keywords: ["ইতিহাস", "মুক্তিযুদ্ধ", "ভাষা আন্দোলন", "১৯৭১", "১৯৫২", "history", "bangladesh history", "liberation war", "itishash"],
  },
  {
    id: "service-establishment",
    title: "বাংলাদেশের ঐতিহ্যবাহী প্রতিষ্ঠান",
    subtitle: "জাতীয় সংসদ, বাংলাদেশ ব্যাংক, পাবলিক বিশ্ববিদ্যালয় ও গুরুত্বপূর্ণ প্রতিষ্ঠান",
    label: "প্রতিষ্ঠান",
    url: "/bangladesh/establishment",
    type: "establishment",
    icon: "building-office",
    color: "teal",
    keywords: ["প্রতিষ্ঠান", "বিশ্ববিদ্যালয়", "জাতীয় সংসদ", "বাংলাদেশ ব্যাংক", "establishment", "institutions", "protishthan"],
  },
  {
    id: "service-person",
    title: "প্রখ্যাত ব্যক্তিত্ব ও গুণীজন",
    subtitle: "বঙ্গবন্ধু, জাতীয় চার নেতা, ভাষা শহীদ, বিজ্ঞানী ও সাহিত্যিকদের জীবনকথা",
    label: "গুণীজন",
    url: "/bangladesh/public-figure",
    type: "person",
    icon: "user",
    color: "indigo",
    keywords: ["ব্যক্তিত্ব", "গুণীজন", "বঙ্গবন্ধু", "মুক্তিযোদ্ধা", "কবি", "সাহিত্যিক", "person", "public figure", "gunijon", "biography"],
  },
  {
    id: "hub-bangladesh",
    title: "বাংলাদেশ তথ্যকোষ",
    subtitle: "বাংলাদেশের পরিচিতি, ইতিহাস, বিশিষ্ট ব্যক্তিবর্গ, পর্যটন ও স্থাপনার একীভূত হাব",
    label: "বাংলাদেশ",
    url: "/bangladesh",
    type: "service",
    icon: "map",
    color: "emerald",
    keywords: ["বাংলাদেশ", "তথ্যকোষ", "বাংলাদেশ হাব", "bangladesh", "bd", "totthokosh"],
  },
  {
    id: "hub-signs",
    title: "চিহ্ন ও প্রতীক",
    subtitle: "সকল ট্রাফিক সাইন, সতর্কতামূলক সংকেত ও জরুরি চিহ্নের সচিত্র নির্দেশিকা",
    label: "চিহ্ন ও প্রতীক",
    url: "/signs",
    type: "service",
    icon: "alert-triangle",
    color: "amber",
    keywords: ["চিহ্ন", "প্রতীক", "সাইন", "ট্রাফিক সাইন", "signs", "symbols", "traffic signs"],
  },
  {
    id: "policy-privacy",
    title: "গোপনীয়তা নীতি",
    subtitle: "তথ্যবক্সের ব্যবহারকারী ডেটা সুরক্ষা ও গোপনীয়তা নীতিমালা",
    label: "নীতিমালা",
    url: "/privacy-policy",
    type: "service",
    icon: "shield",
    color: "zinc",
    keywords: ["গোপনীয়তা", "প্রাইভেসি", "privacy policy", "privacy"],
  },
  {
    id: "policy-terms",
    title: "ব্যবহারের শর্তাবলি",
    subtitle: "তথ্যবক্স ওয়েবসাইট ও সেবাসমূহ ব্যবহারের নিয়ম ও শর্তাবলি",
    label: "নীতিমালা",
    url: "/terms-of-service",
    type: "service",
    icon: "file-text",
    color: "zinc",
    keywords: ["শর্তাবলি", "নিয়মাবলি", "terms of service", "terms"],
  },
  {
    id: "policy-disclaimer",
    title: "দাবিত্যাগ (Disclaimer)",
    subtitle: "তথ্যবক্সের কনটেন্ট, হিসাব ও ধর্মীয়/আইনি তথ্যের দাবিত্যাগ",
    label: "নীতিমালা",
    url: "/disclaimer",
    type: "service",
    icon: "info",
    color: "zinc",
    keywords: ["দাবিত্যাগ", "ডিসক্লেইমার", "disclaimer"],
  },
];

// Helper: Normalize text for matching
function normalizeText(text: string): string {
  return text
    .normalize("NFC")
    .toLowerCase()
    .replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function toSearchItem(item: CatalogItem): SearchItem {
  return {
    _search_title: item.title,
    _search_subtitle: item.subtitle,
    _search_label: item.label,
    _search_url: item.url,
    _search_icon: item.icon || "sparkles",
    _search_color: item.color || "blue",
    _search_type: item.type,
    _search_slug: item.url.split("/").filter(Boolean).pop() || item.id,
    _search_extra: { category: item.label },
  };
}

export function getCatalogByType(type: "tool" | "converter"): SearchItem[] {
  return PLATFORM_SEARCH_CATALOG.filter((item) => item.type === type).map(
    toSearchItem,
  );
}

export function searchLocalCatalog(query: string, limit = 10): SearchItem[] {
  const trimmed = query.trim();
  if (!trimmed || trimmed.length < 2) return [];

  // Parse prefix if any on raw query (e.g. "টুলস: বয়স" or "tools: age")
  let targetType: string | null = null;
  let term = trimmed;
  const prefixMatch = trimmed.match(/^([^:]+):\s*(.*)$/);
  if (prefixMatch) {
    const rawPrefix = normalizeText(prefixMatch[1]);
    term = prefixMatch[2].trim();
    if (["টুলস", "টুল", "tools", "tool"].includes(rawPrefix)) targetType = "tool";
    else if (["কনভার্টার", "converter", "converters"].includes(rawPrefix)) targetType = "converter";
    else if (["জরুরি", "জরুরি সেবা", "emergency"].includes(rawPrefix)) targetType = "contact";
    else if (["দেশ", "country"].includes(rawPrefix)) targetType = "country";
    else if (["ছুটি", "ছুটির দিন", "holiday"].includes(rawPrefix)) targetType = "holiday";
    else if (["ক্যালেন্ডার", "calendar"].includes(rawPrefix)) targetType = "calendar";
    else if (["পর্যটন", "tourism"].includes(rawPrefix)) targetType = "tourism";
    else if (["প্রতিষ্ঠান", "establishment"].includes(rawPrefix)) targetType = "establishment";
    else if (["ইতিহাস", "history"].includes(rawPrefix)) targetType = "history";
    else if (["গুণীজন", "গুনীজন", "person"].includes(rawPrefix)) targetType = "person";
    else if (["ইসলাম", "islam"].includes(rawPrefix)) targetType = "islam";
    else if (["দোয়া", "দোয়া", "dua", "dowa"].includes(rawPrefix)) targetType = "dowa";
  }

  const cleanTerm = normalizeText(term);
  if (!cleanTerm && !targetType) return [];

  // Empty search term with a valid prefix (e.g. "টুলস:" or "converter:") returns full category list
  if (!cleanTerm && targetType) {
    return PLATFORM_SEARCH_CATALOG.filter((item) => item.type === targetType)
      .slice(0, limit)
      .map(toSearchItem);
  }

  // Broad category shortcut queries ("tools", "টুলস", "converter", "কনভার্টার")
  const isToolsShortcut = ["টুলস", "টুল", "tool", "tools"].includes(cleanTerm);
  const isConverterShortcut = [
    "কনভার্টার",
    "converter",
    "converters",
    "রূপান্তর",
  ].includes(cleanTerm);

  const tokens = cleanTerm.split(/\s+/).filter(Boolean);

  const scored: Array<{ item: CatalogItem; score: number }> = [];

  for (const item of PLATFORM_SEARCH_CATALOG) {
    if (targetType && item.type !== targetType) continue;

    const normTitle = normalizeText(item.title);
    const normSub = normalizeText(item.subtitle);
    let score = 0;

    if (isToolsShortcut && item.type === "tool") score += 90;
    if (isConverterShortcut && item.type === "converter") score += 90;

    // Exact or prefix match on title
    if (normTitle === cleanTerm) {
      score += 140;
    } else if (normTitle.startsWith(cleanTerm)) {
      score += 95;
    } else if (normTitle.includes(cleanTerm)) {
      score += 60;
    }

    // Keyword match
    for (const kw of item.keywords) {
      const normKw = normalizeText(kw);
      if (normKw === cleanTerm) {
        score += 85;
      } else if (normKw.startsWith(cleanTerm)) {
        score += 55;
      } else if (normKw.includes(cleanTerm)) {
        score += 30;
      }
    }

    // Subtitle match
    if (normSub.includes(cleanTerm)) {
      score += 18;
    }

    // Multi-token match
    if (tokens.length > 1) {
      const allMatch = tokens.every(
        (t) =>
          normTitle.includes(t) ||
          normSub.includes(t) ||
          item.keywords.some((k) => normalizeText(k).includes(t)),
      );
      if (allMatch) {
        score += 45;
      }
    }

    // Boost tools & converters so they never get buried by editorial records
    if (score > 0 && (item.type === "tool" || item.type === "converter")) {
      score += 20;
    }

    if (score > 0) {
      scored.push({ item, score });
    }
  }

  // Sort descending by score
  scored.sort((a, b) => b.score - a.score);

  return scored.slice(0, limit).map(({ item }) => toSearchItem(item));
}
