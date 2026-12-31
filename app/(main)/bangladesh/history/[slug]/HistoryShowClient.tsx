"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft,
  Calendar,
  ChevronDown,
  Clock,
  ExternalLink,
  Eye,
  MapPin,
  Star,
} from "lucide-react";
import InteractiveActions from "./InteractiveActions";
import MediaGallery from "@/components/MediaGallery";
import CommentSection from "@/components/comments/CommentSection";
import CreatorList from "@/components/creators/CreatorList";
import { ViewCounter } from "@/components/tracking/ViewCounter";
import { COMMENTABLE_TYPES } from "@/config/commentables";
import ArticleDateMeta from "@/components/ArticleDateMeta";
import { normalizeArticleHtml } from "@/lib/content/paragraph-utils";
import { toAbsoluteImageUrl } from "@/lib/seo/image-seo";

export type HistoryImageItem = {
  url: string;
  caption?: string | null;
};

export type HistoryFaqItem = {
  question: string;
  answer: string;
};

export type HistorySourceItem =
  | string
  | {
      name?: string;
      title?: string;
      url?: string;
    };

export type HistoryRecord = {
  id: number;
  title: string;
  slug: string;
  era?: string | null;
  start_year?: string | number | null;
  end_year?: string | number | null;
  division?: string | null;
  district?: string | null;
  thana?: string | null;
  location?: string | null;
  is_featured?: boolean;
  type_label?: string | null;
  category?: { name?: string | null } | null;
  description?: string | null;
  long_description?: string | null;
  image_url?: string | null;
  first_media_url?: string | null;
  images?: HistoryImageItem[];
  faq?: HistoryFaqItem[] | null;
  sources?: HistorySourceItem[] | null;
  author_name?: string | null;
  author_bio?: string | null;
  reviewer_name?: string | null;
  views_count?: number;
  created_at?: string | null;
  published_at?: string | null;
  updated_at?: string | null;
  source_url?: string | null;
  source_name?: string | null;
  reactions?: {
    like_count: number;
    dislike_count: number;
    user_has_liked: boolean;
    user_has_disliked: boolean;
  };
};

type Props = {
  history: HistoryRecord;
};

function isSafeHttpUrl(url?: string | null): url is string {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export default function HistoryShowClient({ history }: Props) {
  const [heroImageFailed, setHeroImageFailed] = useState(false);

  const cleanTitle = history.title.trim();
  const reactions = {
    like_count: history.reactions?.like_count ?? 0,
    dislike_count: history.reactions?.dislike_count ?? 0,
    user_has_liked: history.reactions?.user_has_liked ?? false,
    user_has_disliked: history.reactions?.user_has_disliked ?? false,
  };

  const yearLabel =
    history.start_year && history.end_year
      ? `${history.start_year} – ${history.end_year}`
      : history.start_year || history.end_year
        ? String(history.start_year || history.end_year)
        : null;

  const locationParts = [history.thana, history.district, history.division]
    .map((v) => v?.trim() || "")
    .filter((v) => v.length > 0 && v.toLowerCase() !== "null");
  const locationLabel =
    locationParts.join(" • ") || history.location?.trim() || null;

  const primaryImage = toAbsoluteImageUrl(
    history.image_url || history.first_media_url,
  );
  const galleryMedia = Array.isArray(history.images)
    ? history.images
        .map((img) => {
          const url = toAbsoluteImageUrl(img.url);
          return url ? { url, caption: img.caption || cleanTitle } : null;
        })
        .filter((m): m is { url: string; caption: string } => m !== null)
    : [];

  const hasMultipleImages = galleryMedia.length > 1;
  const heroImageUrl =
    !hasMultipleImages && !heroImageFailed
      ? primaryImage || galleryMedia[0]?.url || null
      : null;

  const bodyHtml =
    history.description?.trim() || history.long_description?.trim() || "";
  const extraLongHtml =
    history.description?.trim() &&
    history.long_description?.trim() &&
    history.long_description.trim() !== history.description.trim()
      ? history.long_description.trim()
      : "";

  const validFaqs = Array.isArray(history.faq)
    ? history.faq.filter((f) => f && f.question?.trim() && f.answer?.trim())
    : [];

  const validSources = Array.isArray(history.sources)
    ? history.sources.filter(Boolean)
    : [];

  const hasKeyFacts = Boolean(history.era?.trim() || yearLabel || locationLabel);

  return (
    <article className="mx-auto w-full min-w-0 max-w-3xl space-y-6 overflow-x-clip px-4 py-6 sm:px-6">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400 sm:text-sm"
      >
        <Link
          href="/"
          className="hover:text-zinc-900 hover:underline dark:hover:text-zinc-100"
        >
          হোম
        </Link>
        <span aria-hidden="true">/</span>
        <Link
          href="/bangladesh"
          className="hover:text-zinc-900 hover:underline dark:hover:text-zinc-100"
        >
          বাংলাদেশ
        </Link>
        <span aria-hidden="true">/</span>
        <Link
          href="/bangladesh/history"
          className="hover:text-zinc-900 hover:underline dark:hover:text-zinc-100"
        >
          ইতিহাস
        </Link>
        <span aria-hidden="true">/</span>
        <span
          aria-current="page"
          className="truncate font-medium text-zinc-900 dark:text-zinc-100"
        >
          {cleanTitle}
        </span>
      </nav>

      {/* Editorial Hero Header (collapses cleanly when image missing or fails) */}
      <header className="space-y-4 overflow-hidden rounded-2xl border border-zinc-200/80 bg-zinc-400/5 dark:border-zinc-800/80">
        {heroImageUrl && (
          <div className="relative aspect-[16/9] w-full overflow-hidden bg-zinc-400/10">
            <Image
              src={heroImageUrl}
              alt={cleanTitle}
              fill
              priority
              sizes="(max-width: 768px) 100vw, 768px"
              onError={() => setHeroImageFailed(true)}
              className="object-cover"
            />
          </div>
        )}

        <div className="space-y-3 p-5 sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0 flex-1 space-y-2">
              <div className="flex flex-wrap gap-2">
                {history.era && (
                  <span className="inline-block rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 text-xs font-medium text-[var(--accent-ink)]">
                    {history.era}
                  </span>
                )}
                {history.is_featured && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-xs font-medium text-amber-700 dark:text-amber-400">
                    <Star className="size-3" aria-hidden="true" />
                    <span>বিশেষ</span>
                  </span>
                )}
              </div>

              <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 sm:text-3xl">
                {cleanTitle}
              </h1>
            </div>

            {/* Preserve existing তথ্য প্রদানকারীগণ layout intact */}
            <CreatorList type="history-bd" id={history.id} />
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <div className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-400/10 px-2.5 py-1 text-xs text-zinc-600 dark:text-zinc-400">
              <Eye className="size-3.5" aria-hidden="true" />
              <ViewCounter
                type="history"
                slug={history.slug}
                initial={history.views_count ?? 0}
              />
            </div>

            <ArticleDateMeta
              createdAt={history.published_at || history.created_at}
              updatedAt={history.updated_at}
              sourceUrl={history.source_url}
              sourceName={history.source_name}
            />
          </div>
        </div>
      </header>

      {/* Media Gallery (only when multiple valid images exist) */}
      {hasMultipleImages && (
        <div className="overflow-hidden rounded-2xl">
          <MediaGallery media={galleryMedia} />
        </div>
      )}

      {/* Structured Timeline & Location Highlight Box */}
      {hasKeyFacts && (
        <section
          aria-label="সময়কাল ও অবস্থান"
          className="rounded-2xl border border-zinc-200/80 border-l-2 border-l-[var(--accent-primary)] bg-zinc-400/5 p-4 dark:border-zinc-800/80 dark:border-l-[var(--accent-primary)] sm:p-5"
        >
          <h2 className="mb-3 text-base font-bold text-zinc-900 dark:text-zinc-100">
            সময়কাল ও অবস্থান
          </h2>
          <dl className="grid grid-cols-1 gap-2.5 text-sm text-zinc-700 dark:text-zinc-300 sm:grid-cols-2">
            {history.era?.trim() && (
              <div className="flex items-center gap-2">
                <Clock className="size-4 shrink-0 text-[var(--accent-ink)]" aria-hidden="true" />
                <dt className="text-zinc-500 dark:text-zinc-400">যুগ:</dt>
                <dd className="font-medium">{history.era.trim()}</dd>
              </div>
            )}
            {yearLabel && (
              <div className="flex items-center gap-2">
                <Calendar className="size-4 shrink-0 text-[var(--accent-ink)]" aria-hidden="true" />
                <dt className="text-zinc-500 dark:text-zinc-400">সময়কাল:</dt>
                <dd className="font-medium">{yearLabel}</dd>
              </div>
            )}
            {locationLabel && (
              <div className="flex items-center gap-2 sm:col-span-2">
                <MapPin className="size-4 shrink-0 text-[var(--accent-ink)]" aria-hidden="true" />
                <dt className="text-zinc-500 dark:text-zinc-400">অবস্থান:</dt>
                <dd className="font-medium">{locationLabel}</dd>
              </div>
            )}
          </dl>
        </section>
      )}

      {/* Main Content */}
      {bodyHtml && (
        <section className="space-y-3">
          <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">
            বিস্তারিত ইতিহাস
          </h2>
          <div
            className="prose max-w-none text-base leading-[1.75] dark:prose-invert"
            dangerouslySetInnerHTML={{
              __html: normalizeArticleHtml(bodyHtml),
            }}
          />
          {extraLongHtml && (
            <div
              className="prose max-w-none pt-2 text-base leading-[1.75] dark:prose-invert"
              dangerouslySetInnerHTML={{
                __html: normalizeArticleHtml(extraLongHtml),
              }}
            />
          )}
        </section>
      )}

      {/* Sources (only when present) */}
      {validSources.length > 0 && (
        <section className="space-y-2.5 rounded-2xl border border-zinc-200/80 bg-zinc-400/5 p-4 dark:border-zinc-800/80 sm:p-5">
          <h2 className="text-base font-bold text-zinc-900 dark:text-zinc-100">
            তথ্যসূত্র
          </h2>
          <ul className="space-y-1.5 text-sm text-zinc-600 dark:text-zinc-400">
            {validSources.map((src, idx) => {
              if (typeof src === "string") {
                return <li key={idx}>• {src}</li>;
              }
              const label = src.title || src.name || src.url;
              if (!label) return null;
              return (
                <li key={idx}>
                  {isSafeHttpUrl(src.url) ? (
                    <a
                      href={src.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-[var(--accent-ink)] hover:underline"
                    >
                      <span>{label}</span>
                      <ExternalLink className="size-3.5 shrink-0" aria-hidden="true" />
                    </a>
                  ) : (
                    <span>• {label}</span>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {/* Real FAQs (only when backend provides real items) */}
      {validFaqs.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">
            প্রশ্নোত্তর
          </h2>
          <div className="space-y-2">
            {validFaqs.map((faq, idx) => (
              <details
                key={idx}
                className="group overflow-hidden rounded-xl border border-zinc-200/80 bg-zinc-400/5 dark:border-zinc-800/80"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-zinc-400/10">
                  <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                    {faq.question}
                  </h3>
                  <ChevronDown
                    className="size-4 shrink-0 text-zinc-500 transition-transform group-open:rotate-180"
                    aria-hidden="true"
                  />
                </summary>
                <div className="border-t border-zinc-200/60 px-4 pb-4 pt-3 text-sm leading-[1.75] text-zinc-700 dark:border-zinc-800/60 dark:text-zinc-300">
                  {faq.answer}
                </div>
              </details>
            ))}
          </div>
        </section>
      )}

      {/* Like / Dislike / Share */}
      <InteractiveActions
        historyId={history.id}
        initialData={{
          reactions,
          title: cleanTitle,
          slug: history.slug,
        }}
      />

      {/* Back Link */}
      <Link
        href="/bangladesh/history"
        className="inline-flex items-center gap-2 text-sm font-medium text-zinc-700 hover:text-[var(--accent-ink)] hover:underline dark:text-zinc-300"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        <span>ইতিহাস তালিকায় ফিরে যান</span>
      </Link>

      <CommentSection type={COMMENTABLE_TYPES.HISTORY_BD} id={history.id} />
    </article>
  );
}
