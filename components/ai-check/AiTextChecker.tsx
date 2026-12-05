"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  ClipboardPaste,
  Eraser,
  Lightbulb,
  Loader2,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import {
  ApiError,
  checkText,
  getCheckInfo,
  riskStyle,
  type CheckInfo,
  type CheckResult,
} from "@/lib/ai-check";

function ScoreRing({ score, stroke }: { score: number; stroke: string }) {
  const clamped = Math.max(0, Math.min(100, Math.round(score)));
  const r = 56;
  const c = 2 * Math.PI * r;
  return (
    <svg
      viewBox="0 0 140 140"
      className="size-36 shrink-0 sm:size-40"
      role="img"
      aria-label={`AI সম্ভাবনা ${clamped}%`}
    >
      <circle
        cx="70"
        cy="70"
        r={r}
        fill="none"
        strokeWidth="12"
        className="stroke-zinc-200 dark:stroke-zinc-700"
      />
      <circle
        cx="70"
        cy="70"
        r={r}
        fill="none"
        strokeWidth="12"
        strokeLinecap="round"
        stroke={stroke}
        strokeDasharray={c}
        strokeDashoffset={c * (1 - clamped / 100)}
        transform="rotate(-90 70 70)"
        style={{ transition: "stroke-dashoffset .6s ease" }}
      />
      <text
        x="70"
        y="68"
        textAnchor="middle"
        className="fill-zinc-900 text-2xl font-bold dark:fill-zinc-50"
      >
        {clamped}%
      </text>
      <text
        x="70"
        y="88"
        textAnchor="middle"
        className="fill-zinc-500 text-xs dark:fill-zinc-400"
      >
        AI সম্ভাবনা
      </text>
    </svg>
  );
}

function formatLanguageBn(lang?: string | null): string {
  if (!lang) return "অজানা";
  const normalized = lang.toLowerCase();
  if (normalized === "bn" || normalized === "bengali" || normalized === "bangla") {
    return "বাংলা";
  }
  if (normalized === "en" || normalized === "english") {
    return "ইংরেজি";
  }
  if (normalized === "mixed") {
    return "মিশ্র (বাংলা ও ইংরেজি)";
  }
  return lang;
}

export default function AiTextChecker() {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<CheckResult | null>(null);
  const [info, setInfo] = useState<CheckInfo | null>(null);

  useEffect(() => {
    let alive = true;
    getCheckInfo()
      .then((data) => {
        if (alive) setInfo(data);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  const words = useMemo(
    () => text.trim().split(/\s+/).filter(Boolean).length,
    [text],
  );
  const chars = text.length;
  const minWords = info?.min_words ?? 60;
  const maxChars = info?.max_chars ?? 20000;
  const tooShort = words < minWords;
  const tooLong = chars > maxChars;
  const canSubmit = !loading && !tooShort && !tooLong;

  async function run() {
    if (!canSubmit) return;
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const res = await checkText(text);
      setResult(res);
    } catch (e: unknown) {
      if (e instanceof ApiError) {
        if (e.status === 429) {
          setError("অনেক বেশি অনুরোধ হয়েছে, কিছুক্ষণ পর আবার চেষ্টা করুন।");
        } else if (e.status === 422) {
          setError(
            e.message ||
              `অনুগ্রহ করে কমপক্ষে ${minWords}টি শব্দ এবং সর্বোচ্চ ${maxChars} অক্ষরের মধ্যে লেখা দিন।`,
          );
        } else {
          setError(e.message || "যাচাই করতে সমস্যা হয়েছে, আবার চেষ্টা করুন।");
        }
      } else {
        setError("যাচাই করতে সমস্যা হয়েছে, আবার চেষ্টা করুন।");
      }
    } finally {
      setLoading(false);
    }
  }

  async function paste() {
    try {
      const t = await navigator.clipboard.readText();
      setText(t.slice(0, maxChars));
      setError("");
    } catch {
      setError("ক্লিপবোর্ড পড়া যায়নি, হাতে পেস্ট করুন (Ctrl+V)।");
    }
  }

  const style = result ? (riskStyle[result.risk] ?? riskStyle.unknown) : null;

  return (
    <div className="mx-auto w-full space-y-6">
      <div className="rounded-2xl border border-[var(--surface-border)] bg-[var(--surface-card)] p-4 shadow-sm sm:p-5">
        <label htmlFor="ai-checker-textarea" className="sr-only">
          যাচাই করার জন্য লেখা
        </label>
        <textarea
          id="ai-checker-textarea"
          value={text}
          onChange={(e) => setText(e.target.value.slice(0, maxChars))}
          rows={11}
          placeholder="এখানে আপনার বাংলা বা ইংরেজি লেখা পেস্ট করুন বা লিখুন..."
          className="w-full resize-y rounded-xl border border-[var(--surface-border)] bg-zinc-400/5 p-3.5 text-base leading-7 text-zinc-900 placeholder:text-zinc-500 focus:border-[var(--accent-primary)] focus:outline-none dark:text-zinc-100"
        />

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1 text-xs sm:text-sm">
            <div className="font-medium text-zinc-600 tabular-nums dark:text-zinc-400">
              <span>{words.toLocaleString("bn-BD")} শব্দ</span>
              <span className="mx-1.5">·</span>
              <span>
                {chars.toLocaleString("bn-BD")} / {maxChars.toLocaleString("bn-BD")} অক্ষর
              </span>
            </div>
            {tooShort && (
              <p className="text-xs text-amber-600 dark:text-amber-400">
                যাচাই করতে কমপক্ষে {minWords}টি শব্দ প্রয়োজন (আরও{" "}
                {Math.max(0, minWords - words)}টি শব্দ বাকি)।
              </p>
            )}
            {tooLong && (
              <p className="text-xs text-red-600 dark:text-red-400">
                সর্বোচ্চ {maxChars.toLocaleString("bn-BD")} অক্ষরের মধ্যে রাখুন।
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={paste}
              type="button"
              className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-[var(--surface-border)] px-3 py-2 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-400/10 sm:text-sm dark:text-zinc-200"
            >
              <ClipboardPaste className="size-4" aria-hidden="true" />
              পেস্ট
            </button>
            <button
              onClick={() => {
                setText("");
                setResult(null);
                setError("");
              }}
              type="button"
              disabled={!text && !result && !error}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-[var(--surface-border)] px-3 py-2 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-400/10 disabled:opacity-40 sm:text-sm dark:text-zinc-200"
            >
              <Eraser className="size-4" aria-hidden="true" />
              মুছুন
            </button>
            <button
              onClick={run}
              disabled={!canSubmit}
              type="button"
              className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-5 py-2 text-xs font-semibold text-[var(--accent-foreground)] transition-colors hover:bg-[var(--accent-hover)] disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm"
            >
              {loading ? (
                <>
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  চেক হচ্ছে...
                </>
              ) : (
                <>
                  <Sparkles className="size-4" aria-hidden="true" />
                  কনটেন্ট চেক করুন
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-2xl border border-red-500/30 bg-[var(--status-danger-soft)] p-4 text-sm text-[var(--status-danger)]"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {result && style && (
        <div className="space-y-6 rounded-2xl border border-[var(--surface-border)] bg-[var(--surface-card)] p-5 shadow-sm sm:p-6">
          {/* Score & Risk Summary */}
          <div className="flex flex-col items-center gap-5 sm:flex-row">
            <ScoreRing score={result.score} stroke={style.stroke} />
            <div className="space-y-2.5 text-center sm:text-left">
              <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-semibold ${style.bg} ${style.text}`}
                >
                  {result.risk === "low" ? (
                    <CheckCircle2 className="size-4" aria-hidden="true" />
                  ) : (
                    <ShieldAlert className="size-4" aria-hidden="true" />
                  )}
                  {result.risk_label}
                </span>
                <span className="rounded-full bg-zinc-400/15 px-2.5 py-1 text-xs font-medium text-zinc-700 dark:text-zinc-300">
                  ভাষা: {formatLanguageBn(result.language)}
                </span>
                <span className="rounded-full bg-zinc-400/15 px-2.5 py-1 text-xs font-medium text-zinc-700 tabular-nums dark:text-zinc-300">
                  {result.word_count.toLocaleString("bn-BD")} শব্দ
                </span>
              </div>

              <p className="text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
                {result.risk === "high" &&
                  "লেখাটিতে AI-সুলভ প্যাটার্ন অনেক বেশি। নিজের ভাষায়, নিজের অভিজ্ঞতা যোগ করে সম্পাদনা করুন।"}
                {result.risk === "medium" &&
                  "কিছু অংশে AI-সুলভ প্যাটার্ন রয়েছে। নিচের পরামর্শ দেখে লেখাটি আরও স্বাভাবিক করতে পারেন।"}
                {result.risk === "low" &&
                  "লেখাটি স্বাভাবিক ও মানুষের লেখার মতো দেখাচ্ছে।"}
              </p>
            </div>
          </div>

          {/* Layer Breakdown */}
          {Array.isArray(result.layers) && result.layers.length > 0 && (
            <div className="space-y-3 border-t border-[var(--surface-border)] pt-5">
              <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                ধাপে ধাপে বিশ্লেষণ
              </h2>
              <div className="space-y-3">
                {result.layers.map((layer) => {
                  const layerScore =
                    layer.score !== null ? Math.round(layer.score) : null;
                  const barColor =
                    layerScore === null
                      ? "bg-zinc-400"
                      : layerScore >= (info?.thresholds?.action ?? 70)
                        ? "bg-red-500"
                        : layerScore >= (info?.thresholds?.review ?? 50)
                          ? "bg-amber-500"
                          : "bg-green-500";
                  return (
                    <div
                      key={layer.key}
                      className="rounded-xl border border-[var(--surface-border)] bg-zinc-400/5 p-3.5"
                    >
                      <div className="flex items-center justify-between gap-2 text-sm font-medium text-zinc-900 dark:text-zinc-100">
                        <span>{layer.label}</span>
                        <span className="text-xs font-semibold text-zinc-600 tabular-nums dark:text-zinc-400">
                          {layerScore === null ? "প্রযোজ্য নয়" : `${layerScore}%`}
                        </span>
                      </div>
                      {layerScore !== null && (
                        <div className="mt-2 h-2 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-700">
                          <div
                            className={`h-2 rounded-full transition-all duration-500 ${barColor}`}
                            style={{ width: `${Math.min(100, Math.max(0, layerScore))}%` }}
                          />
                        </div>
                      )}
                      {Array.isArray(layer.notes) && layer.notes.length > 0 && (
                        <ul className="mt-2 space-y-1 text-xs text-zinc-600 dark:text-zinc-400">
                          {layer.notes.map((note, idx) => (
                            <li key={idx}>• {note}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Improvement Tips */}
          {Array.isArray(result.tips) && result.tips.length > 0 && (
            <div className="rounded-xl border border-[var(--surface-border)] bg-[var(--accent-soft)] p-4">
              <h2 className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-[var(--accent-ink)]">
                <Lightbulb className="size-4" aria-hidden="true" />
                কীভাবে উন্নত করবেন
              </h2>
              <ul className="list-disc space-y-1.5 pl-5 text-sm text-zinc-800 dark:text-zinc-200">
                {result.tips.map((tip, idx) => (
                  <li key={idx}>{tip}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Disclaimer */}
          {result.disclaimer && (
            <p className="border-t border-[var(--surface-border)] pt-3 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
              {result.disclaimer}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
