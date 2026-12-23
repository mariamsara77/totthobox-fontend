"use client";

import { useMemo, useState, useEffect, type ClipboardEvent } from "react";
import {
  Printer,
  Languages,
  Clipboard,
  Check,
  Trash2,
  ArrowUpDown,
  Eye,
  EyeOff,
  Info,
} from "lucide-react";
import {
  convertToAdarshalipi,
  convertToAnsiSegments,
  splitMarkedAnsi,
  findProblemWords,
  runConverterTests,
  FOREIGN,
} from "./adorshoLipi";

// Word e install kora font er nam hubohu din
const ANSI_FONT = "AdarshaLipiExp";
const ENGLISH_FONT = "Times New Roman";

// ব্রাউজার U+00AD দেখায় না, তাই স্ক্রিনে U+E000 (gid=134, lsb=-77)
const toScreen = (s: string) => s.replace(/\u00AD/g, "\uE000");
const fromScreen = (s: string) => s.replace(/\uE000/g, "\u00AD");

const escapeHtml = (s: string) =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\n/g, "<br>");

// Word theke paste: onno font er lekha ke {{English}} kora
function markEnglishFromHtml(html: string): string | null {
  const doc = new DOMParser().parseFromString(html, "text/html");
  let sawAnsi = false;
  let out = "";

  const walk = (node: Node, font: string) => {
    if (node.nodeType === Node.TEXT_NODE) {
      const text = (node.textContent ?? "")
        .replace(/\u200B/g, "")
        .replace(/\u00A0/g, " ")
        .replace(/\r?\n/g, " ");
      const isAnsi = /ad[ao]rsh/i.test(font);
      if (isAnsi) sawAnsi = true;
      out +=
        font && !isAnsi && (/[A-Za-z0-9‘’“”]/.test(text) || FOREIGN.test(text))
          ? `{{${text}}}`
          : text;
      return;
    }
    if (!(node instanceof HTMLElement) || /^(STYLE|SCRIPT)$/.test(node.tagName))
      return;
    const own = node.style.fontFamily || node.getAttribute("face") || font;
    node.childNodes.forEach((child) => walk(child, own));
    if (/^(P|DIV|BR|LI)$/.test(node.tagName)) out += "\n";
  };

  walk(doc.body, "");
  return sawAnsi ? out.trim() : null;
}

export default function AdorshoLipiConverter() {
  useEffect(() => {
    console.table(runConverterTests());
  }, []);

  const [source, setSource] = useState<"u" | "a">("u");
  const [input, setInput] = useState("");
  const [showAnsiPreview, setShowAnsiPreview] = useState(false);
  const [copied, setCopied] = useState<"u" | "a" | "p" | null>(null);

  const segments = useMemo(
    () =>
      source === "u" ? convertToAnsiSegments(input) : splitMarkedAnsi(input),
    [source, input],
  );
  const unicode = source === "u" ? input : convertToAdarshalipi(input);
  const ansiRaw =
    source === "a"
      ? input
      : segments.map((s) => (s.english ? `{{${s.text}}}` : s.text)).join("");
  const problems = useMemo(
    () => (source === "u" ? findProblemWords(input) : []),
    [source, input],
  );

  const unknown = useMemo(
    () =>
      source === "a"
        ? [
            ...new Set(
              segments
                .filter((s) => !s.english)
                .flatMap(
                  (s) =>
                    convertToAdarshalipi(s.text).match(
                      /[^\x00-\x7F\u0980-\u09FF\u0964\u0965\u200C\u200D‘’“”]/g,
                    ) ?? [],
                ),
            ),
          ]
        : [],
    [source, segments],
  );

  const change = (from: "u" | "a", value: string) => {
    setSource(from);
    setInput(from === "a" ? fromScreen(value) : value);
  };

  const flash = (type: "u" | "a" | "p") => {
    setCopied(type);
    setTimeout(() => setCopied(null), 2000);
  };

  const copyUnicode = async () => {
    if (!unicode) return;
    await navigator.clipboard.writeText(unicode);
    flash("u");
  };

  // Word e auto font shoho copy
  const copyAnsi = async () => {
    if (!segments.length) return;
    const plain = segments.map((s) => s.text).join("");
    const html = segments
      .map(
        (s) =>
          `<span style="font-family:'${s.english ? ENGLISH_FONT : ANSI_FONT}'">${escapeHtml(s.text.replace(/\u00AD/g, "®"))}</span>`,
      )
      .join("");
    try {
      await navigator.clipboard.write([
        new ClipboardItem({
          "text/html": new Blob([html], { type: "text/html" }),
          "text/plain": new Blob([plain], { type: "text/plain" }),
        }),
      ]);
    } catch {
      await navigator.clipboard.writeText(plain);
    }
    flash("a");
  };

  // Plain text copy (Word e paste kore AdarshaLipiExp font dile mid e-kar nikhut thake)
  const copyAnsiPlain = async () => {
    if (!segments.length) return;
    const plain = segments.map((s) => s.text).join("");
    await navigator.clipboard.writeText(plain);
    flash("p");
  };

  const pasteAnsi = (e: ClipboardEvent<HTMLTextAreaElement>) => {
    const marked = markEnglishFromHtml(e.clipboardData.getData("text/html"));
    if (marked === null) return;
    e.preventDefault();
    const { selectionStart, selectionEnd, value } = e.currentTarget;
    change(
      "a",
      value.slice(0, selectionStart) + marked + value.slice(selectionEnd),
    );
  };

  const card =
    "rounded-2xl border border-zinc-200/80 dark:border-zinc-800 bg-zinc-400/10 p-5 shadow-sm space-y-4";
  const box =
    "w-full min-h-40 rounded-xl border border-zinc-300/70 dark:border-zinc-700 bg-zinc-400/10 p-4 leading-relaxed outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition";
  const primaryBtn =
    "inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-emerald-600 text-white hover:bg-emerald-700 active:scale-[0.99] transition cursor-pointer disabled:opacity-50";
  const secondaryBtn =
    "inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium border border-zinc-300 dark:border-zinc-700 bg-zinc-100/80 dark:bg-zinc-800/80 hover:bg-zinc-200/80 dark:hover:bg-zinc-700/80 transition cursor-pointer";
  const dangerBtn =
    "inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-900/60 bg-rose-50/70 dark:bg-rose-950/30 hover:bg-rose-100 dark:hover:bg-rose-950/60 transition cursor-pointer";

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <header className="text-center space-y-1.5">
        <h1 className="text-2xl font-semibold tracking-tight">
          আদর্শলিপি ⇄ ইউনিকোড কনভার্টার
        </h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          রিয়েল-টাইম উভয়মুখী বাংলা লিপি রূপান্তর
        </p>
      </header>

      <article className={card}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 font-medium">
            <Printer className="size-4 text-emerald-600 dark:text-emerald-400" />
            আদর্শলিপি (ANSI)
          </h2>
          <button
            type="button"
            onClick={() => setShowAnsiPreview((v) => !v)}
            className={secondaryBtn}
          >
            {showAnsiPreview ? (
              <>
                <EyeOff className="size-4" />
                প্রিভিউ বন্ধ করুন
              </>
            ) : (
              <>
                <Eye className="size-4" />
                প্রিভিউ দেখুন
              </>
            )}
          </button>
        </div>

        <textarea
          value={toScreen(ansiRaw)}
          onCopy={(e) => {
            e.preventDefault();
            const { value, selectionStart, selectionEnd } = e.currentTarget;
            e.clipboardData.setData(
              "text/plain",
              fromScreen(value.slice(selectionStart, selectionEnd)),
            );
          }}
          onCut={(e) => {
            e.preventDefault();
            const target = e.currentTarget;
            const { selectionStart, selectionEnd } = target;
            e.clipboardData.setData(
              "text/plain",
              fromScreen(target.value.slice(selectionStart, selectionEnd)),
            );
            target.setRangeText("");
            change("a", target.value);
          }}
          onChange={(e) => change("a", e.target.value)}
          onPaste={pasteAnsi}
          spellCheck={false}
          aria-label="আদর্শলিপি লেখা"
          placeholder="আদর্শলিপি লেখা এখানে দিন..."
          className={`${box} adorsholipi-exp resize-y`}
        />

        {showAnsiPreview && (
          <div className="space-y-1.5">
            <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              ফন্ট প্রিভিউ (বাংলা + ইংরেজি আলাদা ফন্টে):
            </span>
            <div
              aria-label="আদর্শলিপি প্রিভিউ"
              className={`${box} whitespace-pre-wrap break-words`}
            >
              {segments.map((s, i) => (
                <span
                  key={i}
                  className={s.english ? "font-serif" : "adorsholipi-exp"}
                >
                  {s.english ? s.text : toScreen(s.text)}
                </span>
              ))}
            </div>
          </div>
        )}

        <p className="flex items-start gap-2 rounded-lg border border-sky-200/80 dark:border-sky-900/50 bg-sky-50/70 dark:bg-sky-950/30 px-3 py-2 text-xs text-sky-800 dark:text-sky-300">
          <Info className="size-4 shrink-0 mt-0.5" />
          <span>
            MS Word-এ নিখুঁত <code className="font-mono">ে</code>-কার ও মার্জিন
            পেতে বক্সের লেখা মার্ক করে{" "}
            <kbd className="px-1 py-0.5 rounded bg-sky-200/60 dark:bg-sky-900/60 font-mono">
              Ctrl+C
            </kbd>{" "}
            (অথবা <strong>প্লেইন কপি</strong>) দিয়ে পেস্ট করে{" "}
            <strong>AdarshaLipiExp</strong> ফন্ট সিলেক্ট করুন।
          </span>
        </p>

        {problems.length > 0 && (
          <p
            role="alert"
            className="text-sm text-amber-600 dark:text-amber-400"
          >
            এই শব্দগুলো মিলিয়ে দেখুন: {problems.slice(0, 10).join(", ")}
          </p>
        )}
        {unknown.length > 0 && (
          <p
            role="alert"
            className="text-sm text-amber-600 dark:text-amber-400"
          >
            অচেনা চিহ্ন, মিলিয়ে দেখুন: {unknown.slice(0, 10).join(" ")}
          </p>
        )}

        <div className="flex flex-wrap justify-end gap-2">
          <button
            type="button"
            onClick={copyAnsiPlain}
            disabled={!segments.length}
            className={primaryBtn}
          >
            {copied === "p" ? (
              <Check className="size-4" />
            ) : (
              <Clipboard className="size-4" />
            )}
            {copied === "p" ? "প্লেইন কপি হয়েছে!" : "প্লেইন কপি"}
          </button>
          {/* <button
            type="button"
            onClick={copyAnsi}
            disabled={!segments.length}
            className={primaryBtn}
          >
            {copied === "a" ? (
              <Check className="size-4" />
            ) : (
              <Clipboard className="size-4" />
            )}
            {copied === "a" ? "কপি হয়েছে!" : "ফন্টসহ কপি (Word)"}
          </button> */}
        </div>
      </article>

      <div className="flex justify-center">
        <span className="inline-flex items-center justify-center size-9 rounded-full border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-500 shadow-xs">
          <ArrowUpDown className="size-4" />
        </span>
      </div>

      <article className={card}>
        <h2 className="flex items-center gap-2 font-medium">
          <Languages className="size-4 text-emerald-600 dark:text-emerald-400" />
          ইউনিকোড (Unicode)
        </h2>
        <textarea
          value={unicode}
          onChange={(e) => change("u", e.target.value)}
          aria-label="ইউনিকোড লেখা"
          placeholder="এখানে ইউনিকোড বাংলা লিখুন..."
          className={`${box} resize-y`}
        />
        <div className="flex flex-wrap justify-between gap-2">
          <button
            type="button"
            onClick={() => change("u", "")}
            className={dangerBtn}
          >
            <Trash2 className="size-4" />
            সব মুছুন
          </button>
          <button
            type="button"
            onClick={copyUnicode}
            disabled={!unicode}
            className={primaryBtn}
          >
            {copied === "u" ? (
              <Check className="size-4" />
            ) : (
              <Clipboard className="size-4" />
            )}
            {copied === "u" ? "কপি হয়েছে!" : "কপি ইউনিকোড"}
          </button>
        </div>
      </article>
    </div>
  );
}
