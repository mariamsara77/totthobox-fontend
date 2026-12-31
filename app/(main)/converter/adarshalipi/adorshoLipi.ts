/*
 * AdarshaLipi (ANSI) <-> Unicode
 * Layer 1: table        - ANSI code gulo
 * Layer 2: segment      - Bangla / English alada
 * Layer 3: normalize    - input porishkar
 * Layer 4: encode       - kar er sthan, ref, jukto borno
 * Layer 5: decode       - ANSI -> Unicode
 * Layer 6: verify       - firiye milano
 */

/* ───────── Layer 1: table ───────── */

type Pair = [ansi: string, uni: string];

const parse = (s: string): Pair[] =>
  s.trim().split(/\s+/).filter(Boolean).map((p) => {
    const i = p.indexOf("=", 1);

    if (i <= 0 || i === p.length - 1) {
      throw new Error(`Invalid ANSI mapping: ${p}`);
    }

    return [p.slice(0, i), p.slice(i + 1)];
  });

const CONJUNCTS = parse(`
HÉ=এ্য AÉ=অ্য ‚=ক্ক ƒ=ক্ট ƒÊ=ক্ট্র š²=ক্ত šÊ²=ক্ত্র LÁ=ক্ন LÅ=ক্ব LÈ=ক্ম LÉ=ক্য œ²=ক্র LÓ=ক্ল
r=ক্ষ rÁ=ক্ষ্ণ rÅ=ক্ষ্ব rÈ=ক্ষ্ম rÈÉ=ক্ষ্ম্য rÉ=ক্ষ্য „=ক্স MÉ=খ্য MË=খ্র
NÀ=গ্ন ‡=গ্ধ ‡É=গ্ধ্য ‡Ê=গ্ধ্র NÀÉ=গ্ন্য NÄ=গ্ব NÈ=গ্ম NÉ=গ্য NË=গ্র NËÉ=গ্র্য NÔ=গ্ল
OÀ=ঘ্ন OÉ=ঘ্য OË=ঘ্র ˆ=ঙ্ক ˆa=ঙ্ক্ত ˆÉ=ঙ্ক্য ´r=ঙ্ক্ষ ´M=ঙ্খ ´MÉ=ঙ্খ্য ‰=ঙ্গ ‰É=ঙ্গ্য ´O=ঙ্ঘ ´OÉ=ঙ্ঘ্য ´OÊ=ঙ্ঘ্র ´j=ঙ্ম
µQ=চ্চ µR=চ্ছ µRÆ=চ্ছ্ব µRÊ=চ্ছ্র Š=চ্ঞ QÄ=চ্ব QÉ=চ্য ‹=জ্জ ‹Æ=জ্জ্ব Œ=জ্ঝ ‘=জ্ঞ SÅ=জ্ব SÉ=জ্য SÊ=জ্র
’=ঞ্চ “=ঞ্ছ ”=ঞ্জ •=ঞ্ঝ –=ট্ট VÄ=ট্ব VÈ=ট্ম VÉ=ট্য VÊ=ট্র —=ড্ড Xh=ড্ব XÉ=ড্য XÊ=ড্র YÉ=ঢ্য YÊ=ঢ্র
¸V=ণ্ট ˜=ণ্ঠ ˜É=ণ্ঠ্য ™=ণ্ড ™É=ণ্ড্য ™Ê=ণ্ড্র ¸Y=ণ্ঢ ZZ=ণ্ণ ZÄ=ণ্ব ZÈ=ণ্ম ZÉ=ণ্য
š=ত্ত šÆ=ত্ত্ব šÉ=ত্ত্য ›=ত্থ aÁ=ত্ন aÅ=ত্ব aÈ=ত্ম aÈÉ=ত্ম্য aÉ=ত্য œ=ত্র œÉ=ত্র্য bÄ=থ্ব bÉ=থ্য bË=থ্র
cN=দ্গ cO=দ্ঘ Ÿ=দ্দ ŸÅ=দ্দ্ব Ü=দ্ধ à=দ্ব á=দ্ভ áÊ=দ্ভ্র cÈ=দ্ম cÉ=দ্য â=দ্র âÉ=দ্র্য
dÀ=ধ্ন dÄ=ধ্ব dÈ=ধ্ম dÉ=ধ্য dË=ধ্র
¾V=ন্ট ¾VÌ=ন্ট্র ã=ন্ঠ ä=ন্ড äÊ=ন্ড্র ¿¹=ন্ত ¿¹Æ=ন্ত্ব ¿¹É=ন্ত্য ¿»=ন্ত্র ¿»É=ন্ত্র্য ¿Û=ন্থ ¿ÛÊ=ন্থ্র
¾c=ন্দ ¾cÉ=ন্দ্য ¾à=ন্দ্ব ¾cÐ=ন্দ্র å=ন্ধ åÉ=ন্ধ্য åÌ=ন্ধ্র æ=ন্ন eÄ=ন্ব ¾j=ন্ম eÉ=ন্য
ÃV=প্ট ç=প্ত fÀ=প্ন è=প্প fÉ=প্য fË=প্র fÐÉ=প্র্য fÔ=প্ল Ãp=প্স é=ফ্র gÓ=ফ্ল
ê=ব্জ ë=ব্দ ì=ব্ধ î=ব্ব hÉ=ব্য hÐ=ব্র hÔ=ব্ল ih=ভ্ব iÉ=ভ্য ï=ভ্র iÔ=ভ্ল
jÀ=ম্ন Çf=ম্প ÇfÐ=ম্প্র Çg=ম্ফ ð=ম্ব ðÊ=ম্ব্র ñ=ম্ভ ò=ম্ভ্র Çj=ম্ম jÉ=ম্য jË=ম্র jÔ=ম্ল kÉ=য্য
ó=ল্ক óÉ=ল্ক্য ÒN=ল্গ ÒV=ল্ট ô=ল্ড Òf=ল্প Òg=ল্ফ mÄ=ল্ব mi=ল্ভ mÈ=ল্ম mÉ=ল্য õ=ল্ল
ÕQ=শ্চ ÕR=শ্ছ nÀ=শ্ন nÄ=শ্ব nÈ=শ্ম nÉ=শ্য nÐ=শ্র nÔ=শ্ল
×L=ষ্ক ×œ²=ষ্ক্র ø=ষ্ট øÉ=ষ্ট্য øÌ=ষ্ট্র ù=ষ্ঠ ùÉ=ষ্ঠ্য o·=ষ্ণ Öf=ষ্প ÖfÐ=ষ্প্র Ög=ষ্ফ ×h=ষ্ব oÈ=ষ্ম oÉ=ষ্য
ú=স্ক û=স্ক্র ØM=স্খ ØV=স্ট ØVÌ=স্ট্র Ù¹=স্ত ÙaÅ=স্ত্ব Ù¹É=স্ত্য Ù»=স্ত্র ÙÛ=স্থ ÙÛÉ=স্থ্য
pÀ=স্ন pÀÉ=স্ন্য Øf=স্প ØfÊ=স্প্র ØfÔ=স্প্ল Øg=স্ফ ü=স্ব pÈ=স্ম pÉ=স্য pË=স্র pÔ=স্ল
qÁ=হ্ণ q²=হ্ন qÆ=হ্ব þ=হ্ম qÉ=হ্য qÊ=হ্র qÔ=হ্ল sN=ড়্গ
`);

const LETTERS = parse(`
A=অ B=আ C=ই D=ঈ E=উ F=ঊ G=ঋ H=এ I=ঐ J=ও K=ঔ
L=ক M=খ N=গ O=ঘ P=ঙ Q=চ R=ছ S=জ T=ঝ U=ঞ V=ট W=ঠ X=ড Y=ঢ Z=ণ
a=ত b=থ c=দ d=ধ e=ন f=প g=ফ h=ব i=ভ j=ম k=য l=র m=ল n=শ o=ষ p=স q=হ
s=ড় t=ঢ় u=য় v=ৎ w=ং x=ঃ y=ঁ z=।
0=০ 1=১ 2=২ 3=৩ 4=৪ 5=৫ 6=৬ 7=৭ 8=৮ 9=৯
`);

// jukto borner tukro (half form, phola) o kar
const PARTS = parse(`
…=গু ö=শু ý=হু
¡=া £=ী ¤=ু ¥=ু ¦=ু §=ূ ¨=ূ ©=ূ ª=ৃ «=ৃ ±=ৗ
Ú=্ ²=্ক ·=্ঞ ¹=্ত »=্ত্র ¼=্দ ½=্ধ À=্ন Á=্ন Å=্ব Ä=্ব Æ=্ব È=্ম É=্য Ë=্র Ê=্র Ì=্র Ð=্র Ó=্ল Ô=্ল Û=্থ
³=গ্ ´=ঙ্ µ=চ্ ¸=ণ্ ¾=ন্ ¿=ন্ Ã=প্ Ç=ম্ Ò=ল্ Õ=শ্ Ö=ষ্ ×=ষ্ Ø=স্ Ù=স্
º=ত্ত Þ=দ্ধ্ব ÷=শ্ত ¶=জ
`);

// ে ও ৈ: start = shobder shurute, mid = shobder bhitore.
// Glyph chart dekhe matra-wala code ta "mid" e boshan.
// U+00AD (soft hyphen) diben na: browser e adrishyo.
const E_KAR = {
  start: "®",
  mid: "\u00AD",
};
const OI_KAR = { start: "¯", mid: "¯" };
const I_KAR = "¢";
const REPH = "Ñ";

// ড়, ঢ়, য় ke ek character e ana
const single = (s: string) =>
  s.replace(/\u09A1\u09BC/g, "\u09DC")
    .replace(/\u09A2\u09BC/g, "\u09DD")
    .replace(/\u09AF\u09BC/g, "\u09DF");

const toUni = new Map<string, string>();
const toAnsi = new Map<string, string>();
for (const [a, u] of [...CONJUNCTS, ...LETTERS, ...PARTS]) {
  const uni = single(u);
  if (!toUni.has(a)) toUni.set(a, uni);
  if (!toAnsi.has(uni)) toAnsi.set(uni, a);
}

const MAX_KEY = Math.max(...[...toUni.keys(), ...toAnsi.keys()].map((k) => k.length));

function replaceLongest(s: string, map: Map<string, string>): string {
  let out = "";
  for (let i = 0; i < s.length; ) {
    let len = Math.min(MAX_KEY, s.length - i);
    while (len > 1 && !map.has(s.slice(i, i + len))) len--;
    const key = s.slice(i, i + len);
    out += map.get(key) ?? key; // ochena character muche jabe na
    i += len;
  }
  return out;
}

const C = "[\\u0995-\\u09B9\\u09CE\\u09DC-\\u09DF]";
const CLUSTER = `${C}(?:\\u200D?\\u09CD\\u200C?${C})*`;
const UNIT = `(?:${CLUSTER}|[অএ](?:\\u09CD${C})+)`;

/* ───────── Layer 2: Bangla / English ───────── */

export type Segment = { text: string; english: boolean };

// English shobdo, number, email, link, code: songer chinho shoho
const ENGLISH =
  /([!-~]*[A-Za-z0-9][!-~]*(?:[ \t]+[!-~]*[A-Za-z0-9][!-~]*)*)/;

const split = (text: string, pattern: RegExp): Segment[] =>
  text
    .split(pattern)
    .map((part, i) => ({ text: part, english: i % 2 === 1 }))
    .filter((seg) => seg.text !== "");

// ANSI box er {{English}}
export const splitMarkedAnsi = (text: string) =>
  split(text, /\{\{([\s\S]*?)\}\}/);

/* ───────── Layer 3: normalize ───────── */

const normalizeBangla = (text: string) =>
  single(text.normalize("NFC"))
    // শুধু র‍্য-এর ZWJ রাখি
    .replace(/(?<!\u09B0)\u200D|\u200D(?!\u09CD\u09AF)/g, "")

    // ভুল অবস্থানে থাকা কারচিহ্ন ঠিক করা
    // যেমন: পি্র → প্রি, পে্র → প্রে
    .replace(
      new RegExp(
        `(${C})([িেৈ])((?:\\u200D?\\u09CD\\u200C?${C})+)`,
        "g",
      ),
      "$1$3$2",
    )

    // Quote normalize
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')

    .replace(/[\u2013\u2014]/g, "-")

    // ো এবং ৌ normalize
    .replace(/\u09C7\u09BE/g, "\u09CB")
    .replace(/\u09C7\u09D7/g, "\u09CC");

/* ───────── Layer 4: Unicode -> ANSI ───────── */

// ager character eta hole amra shobder bhitore
const IN_WORD = /[\u0980-\u09E3\u200C]/;

function encodeSyllable(cluster: string, kar: string, inWord: boolean): string {
  let reph = "";
  if (cluster.startsWith("র্") && cluster.length > 2) {
    reph = REPH;
    cluster = cluster.slice(2);
  }
  const body = replaceLongest(cluster.replace(/\u200D/g, ""), toAnsi) + reph;
  const pos = inWord ? "mid" : "start";

  switch (kar) {
    case "ি": return I_KAR + body;
    case "ে": return E_KAR[pos] + body;
    case "ৈ": return OI_KAR[pos] + body;
    case "ো": return E_KAR[pos] + body + "¡";
    case "ৌ": return E_KAR[pos] + body + "±";
    default: return body;
  }
}

function banglaToAnsi(text: string): string {
  const src = normalizeBangla(text);
  const syllable = new RegExp(`(${UNIT}\\u09CD?)([িেৈোৌ]?)|([^])`, "g");

  return src.replace(syllable, (_m, cluster, kar, other, offset: number) => {
    if (other !== undefined) return toAnsi.get(other) ?? other;
    const inWord = offset > 0 && IN_WORD.test(src[offset - 1]);
    return encodeSyllable(cluster, kar, inWord);
  });
}

export const convertToAnsiSegments = (text: string): Segment[] =>
  split(text.replace(/[\u2013\u2014]/g, "-"), ENGLISH).flatMap((s) =>
    s.english
      ? [s]
      : split(s.text, FOREIGN).map((p) =>
          p.english ? p : { text: banglaToAnsi(p.text), english: false },
        ),
  );
// (function-er naam ager motoi)
export const convertToAnsi = (text: string): string =>
  convertToAnsiSegments(text).map((s) => s.text).join("");

/* ───────── Layer 5: ANSI -> Unicode ───────── */

const PRE_MARK: Record<string, string> = {
  [I_KAR]: "\uE001",
  "®": "\uE002",
  "\u00AD": "\uE002",
  "\uE000": "\uE002",
  "¯": "\uE003",
  "°": "\uE003",
};
const MARK_KAR = ["", "ি", "ে", "ৈ"];
const REPH_MARK = "\uE010";

const decodeMap = new Map(toUni);
for (const [a, m] of Object.entries(PRE_MARK)) decodeMap.set(a, m);
decodeMap.set(REPH, REPH_MARK);
decodeMap.set("lÉ", "র\u200D্য");

const GLYPHS = [...new Set([...decodeMap.keys()].join(""))]
  .filter((c) => c > "\x7f" && !"‘’“”".includes(c))
  .join("");

export const FOREIGN = new RegExp(`([${GLYPHS}৳॥]+)`);

const karOf = (mark: string) => MARK_KAR[mark.charCodeAt(0) - 0xe000];

function ansiToBangla(text: string): string {
  return replaceLongest(text, decodeMap)
    // ref: purota jukto borner age
    .replace(new RegExp(`(${CLUSTER})([া-ৗঁংঃ]*)\uE010`, "g"), "র্$1$2")
    // ি ে ৈ: purota jukto borner pore
    .replace(
      new RegExp(`([\uE001-\uE003])(${UNIT})`, "g"),
      (_m, mark, unit) => unit + karOf(mark)
    )
    .replace(/[\uE001-\uE003]/g, karOf)
    .replace(/\uE010/g, "র্")
    // হসন্ত (্) বা চন্দ্রবিন্দু (ঁ)-এর আগে ভুল ফাঁকা/NBSP/ZWSP থাকলে সরানো
    .replace(/[ \u00A0\u200B]+(?=[\u0981-\u0983\u09BC\u09BE-\u09CD\u09D7])/g, "")
    // ডাবল হসন্ত (্্) রোধ করা
    .replace(/\u09CD{2,}/g, "\u09CD")
    // ঁ/ং/ঃ স্বরচিহ্নের আগে চলে এলে সেগুলোকে স্বরচিহ্নের পরে নেওয়া (যাতে ো/ৌ এবং কার না ভাঙে)
        // ঁ/ং/ঃ স্বরচিহ্নের আগে চলে এলে সেগুলোকে স্বরচিহ্নের পরে নেওয়া (যাতে ো/ৌ এবং কার না ভাঙে)
    .replace(/([\u0981-\u0983]+)([\u09BE-\u09CC\u09D7]+)/g, "$2$1")
    .replace(/\u09C7\u09BE/g, "\u09CB")
    .replace(/\u09C7\u09D7/g, "\u09CC")
    .replace(/অা/g, "আ")
    .replace(/(^|[\s([{—-])'/g, "$1‘")
    .replace(/'/g, "’")
    .replace(/(^|[\s([{—-])"/g, "$1“")
    .replace(/"/g, "”")
    .normalize("NFC")
    .replace(/\u09DF/g, "\u09AF\u09BC")
    .replace(/\u09DC/g, "\u09A1\u09BC")
    .replace(/\u09DD/g, "\u09A2\u09BC");
}

export const convertToAdarshalipi = (text: string): string =>
  splitMarkedAnsi(text)
    .map((s) => (s.english ? s.text : ansiToBangla(s.text)))
    .join("");

/* ───────── Layer 6: jachai ───────── */

const comparable = (s: string) =>
  s.normalize("NFC")
    .replace(/[\u200C\u200D]/g, "")
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"');

// Unicode -> ANSI -> Unicode kore je shobdo mele na
export function findProblemWords(text: string): string[] {
  const bad = text.split(/\s+/).filter((word) => {
    const segments = convertToAnsiSegments(word);
    const leftover = segments.some((s) => !s.english && /[\u0980-\u09FF]/.test(s.text));
    const back = segments
      .map((s) => (s.english ? s.text : ansiToBangla(s.text)))
      .join("");
    return leftover || comparable(back) !== comparable(normalizeBangla(word));
  });
  return [...new Set(bad)];
}

// ───────── Converter Automated Tests ─────────

const TEST_WORDS = [
  "প্রিন্টের",
  "প্রেক্ষিতে",
  "প্রেরণের",
  "প্রয়োজনীয়",
  "বাংলাদেশ",
  "যুক্তবর্ণ",
  "শ্রদ্ধাঞ্জলি",
  "কার্যক্রম",
  "রাষ্ট্রীয়",
  "দায়িত্ব",
  "সংশ্লিষ্ট",
  "অনুরোধ",
  "সূত্র",
  "পত্রের",
  "ধলেশ্বরীর",
];

export function runConverterTests() {
  return TEST_WORDS.map((input) => {
    // Unicode → ANSI
    const ansi = convertToAnsiSegments(input)
      .map((s) => s.text)
      .join("");

    // ANSI → Unicode
    const output = convertToAdarshalipi(ansi);

    // ANSI-তে বাংলা Unicode রয়ে গেছে কি না
    const hasUnicodeLeft = /[\u0980-\u09FF]/.test(ansi);

    // Original এবং converted output তুলনা
    const passed =
      !hasUnicodeLeft &&
      comparable(output) === comparable(input);

    return {
      input,
      ansi,
      output,
      status: passed ? "PASS" : "FAIL",
      problem: hasUnicodeLeft
        ? "ANSI-তে বাংলা Unicode রয়ে গেছে"
        : passed
          ? "সঠিক"
          : "Round-trip mismatch",
    };
  });
}