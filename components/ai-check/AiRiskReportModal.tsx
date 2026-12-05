"use client";

import { useEffect } from "react";
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Lightbulb,
  Loader2,
  RefreshCw,
  ShieldCheck,
  X,
} from "lucide-react";
import { riskStyle, type CreatorItem } from "@/lib/ai-check";

interface AiRiskReportModalProps {
  open: boolean;
  onClose: () => void;
  postTitle?: string;
  item: CreatorItem | null;
  loading: boolean;
  error: string | null;
  rescanning: boolean;
  onRefresh: () => void;
  onRescan: () => void;
}

function formatScannedAtBn(dateStr?: string | null): string {
  if (!dateStr) return "এখনো স্ক্যান হয়নি";
  try {
    return new Intl.DateTimeFormat("bn-BD", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(dateStr));
  } catch {
    return dateStr;
  }
}

export default function AiRiskReportModal({
  open,
  onClose,
  postTitle,
  item,
  loading,
  error,
  rescanning,
  onRefresh,
  onRescan,
}: AiRiskReportModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const style = item ? (riskStyle[item.risk] ?? riskStyle.unknown) : riskStyle.unknown;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 backdrop-blur-xs sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="ai-risk-modal-title"
    >
      <div
        className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[var(--surface-border)] bg-white shadow-xl dark:bg-zinc-900"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[var(--surface-border)] px-4 py-3.5 sm:px-6">
          <div className="min-w-0 space-y-0.5">
            <h2
              id="ai-risk-modal-title"
              className="text-base font-bold text-zinc-900 sm:text-lg dark:text-zinc-50"
            >
              বিস্তারিত AI-ঝুঁকি রিপোর্ট
            </h2>
            {(postTitle || item?.title) && (
              <p className="truncate text-xs text-zinc-500 sm:text-sm dark:text-zinc-400">
                {item?.title || postTitle}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="রিপোর্ট বন্ধ করুন"
            className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl text-zinc-500 transition-colors hover:bg-zinc-400/15 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-5 overflow-y-auto px-4 py-4 sm:px-6 sm:py-5">
          {loading ? (
            <div className="flex flex-col items-center justify-center gap-3 py-12 text-sm text-zinc-500 dark:text-zinc-400">
              <Loader2 className="size-7 animate-spin text-[var(--accent-primary)]" aria-hidden="true" />
              <span>AI রিপোর্ট লোড হচ্ছে...</span>
            </div>
          ) : error ? (
            <div className="flex flex-col items-center gap-3 rounded-2xl border border-red-500/30 bg-[var(--status-danger-soft)] p-6 text-center">
              <AlertCircle className="size-7 text-[var(--status-danger)]" aria-hidden="true" />
              <p className="text-sm font-medium text-zinc-800 dark:text-zinc-200">{error}</p>
              <button
                type="button"
                onClick={onRefresh}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-[var(--surface-border)] bg-[var(--surface-card)] px-3.5 text-xs font-semibold text-zinc-800 hover:bg-zinc-400/10 dark:text-zinc-100"
              >
                <RefreshCw className="size-3.5" aria-hidden="true" />
                আবার চেষ্টা করুন
              </button>
            </div>
          ) : item ? (
            <>
              {/* Overview */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--surface-border)] bg-[var(--surface-card)] p-4">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold sm:text-sm ${style.bg} ${style.text}`}
                    >
                      {item.score !== null ? `${Math.round(item.score)}% · ` : ""}
                      {item.risk_label}
                    </span>
                    {item.is_approved && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[var(--status-success-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--status-success)]">
                        <ShieldCheck className="size-3.5" aria-hidden="true" />
                        অ্যাডমিন অনুমোদিত
                      </span>
                    )}
                    {item.is_pending && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[var(--status-warn-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--status-warn)]">
                        <AlertTriangle className="size-3.5" aria-hidden="true" />
                        রিভিউয়ের জন্য অপ্রকাশিত
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-zinc-500 dark:text-zinc-400">
                    <span>{item.type_label}</span>
                    <span>শব্দ: {item.word_count.toLocaleString("bn-BD")}</span>
                    <span>সর্বশেষ স্ক্যান: {formatScannedAtBn(item.scanned_at)}</span>
                  </div>
                </div>
              </div>

              {item.is_pending && item.message && (
                <div className="flex items-start gap-2 rounded-xl border border-amber-500/30 bg-[var(--status-warn-soft)] p-3.5 text-sm text-[var(--status-warn)]">
                  <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                  <span>{item.message}</span>
                </div>
              )}

              {/* Layers */}
              {Array.isArray(item.layers) && item.layers.length > 0 && (
                <div className="space-y-2.5">
                  <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                    ধাপে ধাপে বিশ্লেষণ
                  </h3>
                  <div className="space-y-2.5">
                    {item.layers.map((layer) => {
                      const layerScore =
                        layer.score !== null ? Math.round(layer.score) : null;
                      const barColor =
                        layerScore === null
                          ? "bg-zinc-400"
                          : layerScore >= 70
                            ? "bg-red-500"
                            : layerScore >= 50
                              ? "bg-amber-500"
                              : "bg-green-500";
                      return (
                        <div
                          key={layer.key}
                          className="rounded-xl border border-[var(--surface-border)] bg-[var(--surface-card)] p-3"
                        >
                          <div className="flex items-center justify-between text-xs font-medium text-zinc-900 sm:text-sm dark:text-zinc-100">
                            <span>{layer.label}</span>
                            <span className="text-zinc-500 tabular-nums dark:text-zinc-400">
                              {layerScore === null ? "প্রযোজ্য নয়" : `${layerScore}%`}
                            </span>
                          </div>
                          {layerScore !== null && (
                            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-700">
                              <div
                                className={`h-1.5 rounded-full ${barColor}`}
                                style={{
                                  width: `${Math.min(100, Math.max(0, layerScore))}%`,
                                }}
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

              {/* Tips */}
              {Array.isArray(item.tips) && item.tips.length > 0 && (
                <div className="rounded-xl border border-[var(--surface-border)] bg-[var(--accent-soft)] p-3.5">
                  <h3 className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-[var(--accent-ink)]">
                    <Lightbulb className="size-4" aria-hidden="true" />
                    উন্নতির পরামর্শ
                  </h3>
                  <ul className="list-disc space-y-1 pl-5 text-xs text-zinc-800 sm:text-sm dark:text-zinc-200">
                    {item.tips.map((tip, idx) => (
                      <li key={idx}>{tip}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Disclaimer */}
              {item.disclaimer && (
                <p className="border-t border-[var(--surface-border)] pt-3 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
                  {item.disclaimer}
                </p>
              )}
            </>
          ) : (
            <div className="flex flex-col items-center gap-2 py-10 text-center text-sm text-zinc-500 dark:text-zinc-400">
              <CheckCircle2 className="size-7 text-zinc-400" aria-hidden="true" />
              <p>এই পোস্টের জন্য এখনো কোনো AI রিপোর্ট পাওয়া যায়নি।</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-end gap-2 border-t border-[var(--surface-border)] px-4 py-3 sm:px-6">
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-[var(--surface-border)] px-3.5 text-xs font-semibold text-zinc-700 transition-colors hover:bg-zinc-400/10 disabled:opacity-50 dark:text-zinc-200"
          >
            <RefreshCw className={`size-3.5 ${loading ? "animate-spin" : ""}`} aria-hidden="true" />
            রিফ্রেশ
          </button>
          <button
            type="button"
            onClick={onRescan}
            disabled={rescanning || loading}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-4 text-xs font-semibold text-[var(--accent-foreground)] transition-colors hover:bg-[var(--accent-hover)] disabled:opacity-50"
          >
            {rescanning ? (
              <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <RefreshCw className="size-3.5" aria-hidden="true" />
            )}
            পুনরায় স্ক্যান করুন
          </button>
        </div>
      </div>
    </div>
  );
}
