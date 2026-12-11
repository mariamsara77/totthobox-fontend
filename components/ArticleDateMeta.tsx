import { Calendar, ExternalLink, RefreshCw } from "lucide-react";

interface ArticleDateMetaProps {
  createdAt?: string | null;
  updatedAt?: string | null;
  sourceUrl?: string | null;
  sourceName?: string | null;
}

function formatDateBn(value?: string | null): string | null {
  if (!value) return null;
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return null;
  try {
    return new Intl.DateTimeFormat("bn-BD", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(parsed);
  } catch {
    return null;
  }
}

function isSafeHttpUrl(url?: string | null): url is string {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export default function ArticleDateMeta({
  createdAt,
  updatedAt,
  sourceUrl,
  sourceName,
}: ArticleDateMetaProps) {
  const publishedLabel = formatDateBn(createdAt);
  const updatedLabel = formatDateBn(updatedAt);
  const showUpdated = Boolean(updatedLabel && updatedLabel !== publishedLabel);
  const validSource = isSafeHttpUrl(sourceUrl) ? sourceUrl : null;

  if (!publishedLabel && !updatedLabel && !validSource) {
    return null;
  }

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-zinc-600 dark:text-zinc-400">
      {publishedLabel && (
        <span className="inline-flex items-center gap-1.5">
          <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>প্রকাশিত: {publishedLabel}</span>
        </span>
      )}
      {showUpdated && (
        <span className="inline-flex items-center gap-1.5">
          <RefreshCw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>সর্বশেষ আপডেট: {updatedLabel}</span>
        </span>
      )}
      {validSource && (
        <a
          href={validSource}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 font-medium text-[var(--accent-ink)] underline underline-offset-2 hover:opacity-85"
        >
          <span>উৎস: {sourceName || "মূল সূত্র"}</span>
          <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
        </a>
      )}
    </div>
  );
}
