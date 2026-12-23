"use client";

import { useMemo, useState, useEffect, type ClipboardEvent } from "react";
import {
  Printer,
  Languages,
  Clipboard,
  Trash2,
  ArrowUpDown,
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

// browser 00AD dekhay na, tai screen e E000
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
  return sawAnsi ? out.trim() : null; // font tottho na thakle shadharon paste
}

export default function AdorshoLipiConverter() {
  useEffect(() => {
    console.table(runConverterTests());
  }, []);
  const [source, setSource] = useState<"u" | "a">("u");
  const [input, setInput] = useState("");
  const [showAnsiPreview, setShowAnsiPreview] = useState(false);
  const [copied, setCopied] = useState<"u" | "a" | null>(null);

  // ekta-i state (input), baki sob eta theke toiri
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

  // ANSI box e ochena code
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

  const flash = (type: "u" | "a") => {
    setCopied(type);
    setTimeout(() => setCopied(null), 2000);
  };

  const copyUnicode = async () => {
    if (!unicode) return;
    await navigator.clipboard.writeText(unicode);
    flash("u");
  };

  // font shoho copy (Word e Bangla o English nijer font e boshbe)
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

  const button =
    "inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-zinc-400/10 hover:bg-zinc-400/25 transition";
  const box =
    "w-full min-h-40 rounded-xl border border-zinc-400/25 bg-zinc-400/10 p-4 leading-relaxed outline-none focus:ring-2 focus:ring-zinc-400/30";

  return (
    <div className="space-y-4">
      <header className="text-center space-y-2">
        <h1 className="text-2xl tracking-tight">
          আদর্শলিপি ⇄ ইউনিকোড কনভার্টার
        </h1>
        <p>রিয়েল-টাইম উভয়মুখী বাংলা লিপি রূপান্তর</p>
      </header>

      <article className="bg-zinc-400/10 rounded-xl p-4 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2">
            <Printer className="size-4" />
            আদর্শলিপি (ANSI)
          </h2>
          <button
            type="button"
            onClick={() => setShowAnsiPreview((v) => !v)}
            className={button}
          >
            {showAnsiPreview ? "প্রিভিউ বন্ধ করুন" : "প্রিভিউ দেখুন"}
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
            const box = e.currentTarget;
            const { selectionStart, selectionEnd } = box;
            e.clipboardData.setData(
              "text/plain",
              fromScreen(box.value.slice(selectionStart, selectionEnd)),
            );
            box.setRangeText("");
            change("a", box.value);
          }}
          onChange={(e) => change("a", e.target.value)}
          onPaste={pasteAnsi}
          spellCheck={false}
          aria-label="আদর্শলিপি লেখা"
          placeholder="আদর্শলিপি লেখা এখানে দিন..."
          className={`${box} adorsholipi-exp resize-none`}
        />

        {showAnsiPreview && (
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
        )}
        {problems.length > 0 && (
          <p role="alert" className="text-sm text-amber-600">
            এই শব্দগুলো মিলিয়ে দেখুন: {problems.slice(0, 10).join(", ")}
          </p>
        )}
        {unknown.length > 0 && (
          <p role="alert" className="text-sm text-amber-600">
            অচেনা চিহ্ন, মিলিয়ে দেখুন: {unknown.slice(0, 10).join(" ")}
          </p>
        )}
        <div className="flex justify-end">
          <button type="button" onClick={copyAnsi} className={button}>
            <Clipboard className="size-4" />
            {copied === "a" ? "কপি হয়েছে!" : "কপি"}
          </button>
        </div>
      </article>

      <div className="flex justify-center">
        <ArrowUpDown className="size-5" />
      </div>

      <article className="bg-zinc-400/10 rounded-xl p-4 space-y-4">
        <h2 className="flex items-center gap-2">
          <Languages className="size-4" />
          ইউনিকোড (Unicode)
        </h2>
        <textarea
          value={unicode}
          onChange={(e) => change("u", e.target.value)}
          aria-label="ইউনিকোড লেখা"
          placeholder="এখানে ইউনিকোড বাংলা লিখুন..."
          className={`${box} resize-y`}
        />
        <div className="flex justify-between">
          <button
            type="button"
            onClick={() => change("u", "")}
            className={button}
          >
            <Trash2 className="size-4" />
            সব মুছুন
          </button>
          <button type="button" onClick={copyUnicode} className={button}>
            <Clipboard className="size-4" />
            {copied === "u" ? "কপি হয়েছে!" : "কপি ইউনিকোড"}
          </button>
        </div>
      </article>
    </div>
  );
}
