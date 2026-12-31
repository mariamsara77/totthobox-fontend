"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft,
  CalendarClock,
  ChevronDown,
  ExternalLink,
  Eye,
  MapPin,
  Navigation,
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

export type TourismImageItem = {
  url: string;
  caption?: string | null;
};

export type TourismFaqItem = {
  question: string;
  answer: string;
};

export type TourismSourceItem =
  | string
  | {
      name?: string;
      title?: string;
      url?: string;
    };

export type TourismRecord = {
  id: number;
  title: string;
  slug: string;
  tourism_type?: string | null;
  type_label?: string | null;
  description?: string | null;
  how_to_go?: string | null;
  best_time?: string | null;
  image_url?: string | null;
  images?: TourismImageItem[];
  map?: string | null;
  thana?: string | null;
  district?: string | null;
  division?: string | null;
  faq?: TourismFaqItem[] | null;
  sources?: TourismSourceItem[] | null;
  author_name?: string | null;
  author_bio?: string | null;
  reviewer_name?: string | null;
  views_count?: number;
  created_at?: string | null;
  published_at?: string | null;
  updated_at?: string | null;
  source_url?: string | null;
  source_name?: string | null;
  like_count?: number;
  dislike_count?: number;
  has_like?: boolean;
  has_dislike?: boolean;
  reactions?: {
    like_count: number;
    dislike_count: number;
    user_has_liked: boolean;
    user_has_disliked: boolean;
  };
};

type Props = {
  tourism: TourismRecord;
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

export default function TourismShowClient({ tourism }: Props) {
  const [heroImageFailed, setHeroImageFailed] = useState(false);

  const cleanTitle = tourism.title.trim();
  const reactions = {
    like_count: tourism.reactions?.like_count ?? tourism.like_count ?? 0,
    dislike_count:
      tourism.reactions?.dislike_count ?? tourism.dislike_count ?? 0,
    user_has_liked:
      tourism.reactions?.user_has_liked ?? tourism.has_like ?? false,
    user_has_disliked:
      tourism.reactions?.user_has_disliked ?? tourism.has_dislike ?? false,
  };

  // Only show verified non-empty location parts (never fabricate placeholders)
  const locationParts = [tourism.thana, tourism.district, tourism.division]
    .map((p) => p?.trim() || "")
    .filter((p) => p.length > 0 && p.toLowerCase() !== "null");
  const location = locationParts.join(" • ");

  const primaryImage = toAbsoluteImageUrl(tourism.image_url);
  const galleryMedia = Array.isArray(tourism.images)
    ? tourism.images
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

  const howToGoHtml = tourism.how_to_go?.trim() || "";
  const bestTimeHtml = tourism.best_time?.trim() || "";
  const bodyHtml = tourism.description?.trim() || "";

  const validFaqs = Array.isArray(tourism.faq)
    ? tourism.faq.filter((f) => f && f.question?.trim() && f.answer?.trim())
    : [];

  const validSources = Array.isArray(tourism.sources)
    ? tourism.sources.filter(Boolean)
    : [];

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
          href="/bangladesh/tourism"
          className="hover:text-zinc-900 hover:underline dark:hover:text-zinc-100"
        >
          পর্যটন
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
              {tourism.type_label && (
                <span className="inline-block rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 text-xs font-medium text-[var(--accent-ink)]">
                  {tourism.type_label}
                </span>
              )}
              <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 sm:text-3xl">
                {cleanTitle}
              </h1>
              {location && (
                <p className="flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400 sm:text-sm">
                  <MapPin className="size-4 shrink-0" aria-hidden="true" />
                  <span>{location}</span>
                </p>
              )}
            </div>

            {/* Preserve existing তথ্য প্রদানকারীগণ layout intact */}
            <CreatorList type="tourism-bd" id={tourism.id} />
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <div className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-400/10 px-2.5 py-1 text-xs text-zinc-600 dark:text-zinc-400">
              <Eye className="size-3.5" aria-hidden="true" />
              <ViewCounter
                type="tourism"
                slug={tourism.slug}
                initial={tourism.views_count ?? 0}
              />
            </div>

            <ArticleDateMeta
              createdAt={tourism.published_at || tourism.created_at}
              updatedAt={tourism.updated_at}
              sourceUrl={tourism.source_url}
              sourceName={tourism.source_name}
            />
          </div>
        </div>
      </header>

      {/* Multiple Images Gallery */}
      {hasMultipleImages && (
        <div className="overflow-hidden rounded-2xl">
          <MediaGallery media={galleryMedia} />
        </div>
      )}

      {/* Structured Travel-Info Highlight Cards (how_to_go & best_time) */}
      {(howToGoHtml || bestTimeHtml) && (
        <section
          aria-label="ভ্রমণ সংক্রান্ত গুরুত্বপূর্ণ তথ্য"
          className="grid grid-cols-1 gap-4 sm:grid-cols-2"
        >
          {howToGoHtml && (
            <div className="space-y-2 rounded-2xl border border-zinc-200/80 border-l-2 border-l-[var(--accent-primary)] bg-zinc-400/5 p-4 dark:border-zinc-800/80 dark:border-l-[var(--accent-primary)] sm:p-5">
              <h2 className="flex items-center gap-2 text-base font-bold text-zinc-900 dark:text-zinc-100">
                <Navigation
                  className="size-4 shrink-0 text-[var(--accent-ink)]"
                  aria-hidden="true"
                />
                <span>কীভাবে যাবেন</span>
              </h2>
              <div
                className="prose max-w-none text-sm leading-[1.75] text-zinc-700 dark:prose-invert dark:text-zinc-300"
                dangerouslySetInnerHTML={{
                  __html: normalizeArticleHtml(howToGoHtml),
                }}
              />
            </div>
          )}

          {bestTimeHtml && (
            <div className="space-y-2 rounded-2xl border border-zinc-200/80 border-l-2 border-l-[var(--accent-primary)] bg-zinc-400/5 p-4 dark:border-zinc-800/80 dark:border-l-[var(--accent-primary)] sm:p-5">
              <h2 className="flex items-center gap-2 text-base font-bold text-zinc-900 dark:text-zinc-100">
                <CalendarClock
                  className="size-4 shrink-0 text-[var(--accent-ink)]"
                  aria-hidden="true"
                />
                <span>ভ্রমণের সেরা সময়</span>
              </h2>
              <div
                className="prose max-w-none text-sm leading-[1.75] text-zinc-700 dark:prose-invert dark:text-zinc-300"
                dangerouslySetInnerHTML={{
                  __html: normalizeArticleHtml(bestTimeHtml),
                }}
              />
            </div>
          )}
        </section>
      )}

      {/* Main Description */}
      {bodyHtml && (
        <section className="space-y-3">
          <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">
            বিস্তারিত বিবরণ
          </h2>
          <div
            className="prose max-w-none text-base leading-[1.75] dark:prose-invert"
            dangerouslySetInnerHTML={{
              __html: normalizeArticleHtml(bodyHtml),
            }}
          />
        </section>
      )}

      {/* Authoritative Sources (only when present) */}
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
        tourismId={tourism.id}
        initialData={{
          reactions,
          title: cleanTitle,
          slug: tourism.slug,
        }}
      />

      {/* Back Link */}
      <Link
        href="/bangladesh/tourism"
        className="inline-flex items-center gap-2 text-sm font-medium text-zinc-700 hover:text-[var(--accent-ink)] hover:underline dark:text-zinc-300"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        <span>পর্যটন কেন্দ্র তালিকায় ফিরে যান</span>
      </Link>

      <CommentSection type={COMMENTABLE_TYPES.TOURISM_BD} id={tourism.id} />
    </article>
  );
}
