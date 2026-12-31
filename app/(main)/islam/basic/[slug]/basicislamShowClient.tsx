"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ChevronDown, ExternalLink, Eye } from "lucide-react";
import { FaUserPen } from "react-icons/fa6";
import { TbRosetteDiscountCheckFilled } from "react-icons/tb";
import InteractiveActions from "./InteractiveActions";
import MediaGallery from "@/components/MediaGallery";
import CommentSection from "@/components/comments/CommentSection";
import { ViewCounter } from "@/components/tracking/ViewCounter";
import { COMMENTABLE_TYPES } from "@/config/commentables";
import ArticleDateMeta from "@/components/ArticleDateMeta";
import { normalizeArticleHtml } from "@/lib/content/paragraph-utils";
import { toAbsoluteImageUrl } from "@/lib/seo/image-seo";

export type BasicIslamMediaItem = {
  url: string;
  caption?: string | null;
};

export type BasicIslamFaqItem = {
  question: string;
  answer: string;
};

export type BasicIslamSourceItem =
  | string
  | {
      name?: string;
      title?: string;
      url?: string;
    };

export type BasicIslamCreator = {
  id: number | string;
  name: string;
  slug: string;
  avatar_url?: string | null;
  profession?: string | null;
  is_online?: boolean;
  email_verified?: boolean;
  is_verified?: boolean;
  last_active_bn?: string | null;
  last_active_at?: string | null;
};

export type BasicIslamItem = {
  id: number;
  title: string;
  slug: string;
  description?: string | null;
  description_plain?: string | null;
  image_url?: string | null;
  first_media_url?: string | null;
  media?: BasicIslamMediaItem[];
  faq?: BasicIslamFaqItem[] | null;
  sources?: BasicIslamSourceItem[] | null;
  author_name?: string | null;
  author_bio?: string | null;
  reviewer_name?: string | null;
  source_url?: string | null;
  source_name?: string | null;
  views_count?: number;
  like_count?: number;
  dislike_count?: number;
  has_like?: boolean;
  has_dislike?: boolean;
  created_at?: string | null;
  published_at?: string | null;
  updated_at?: string | null;
};

interface Props {
  initialData: {
    item: BasicIslamItem;
    creators: BasicIslamCreator[];
    views?: number;
  };
  slug: string;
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

export default function BasicIslamShowClient({ initialData, slug }: Props) {
  const { item, creators = [], views = 0 } = initialData;
  const [showCreators, setShowCreators] = useState(false);
  const [heroImageFailed, setHeroImageFailed] = useState(false);
  const creatorsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        creatorsRef.current &&
        !creatorsRef.current.contains(e.target as Node)
      ) {
        setShowCreators(false);
      }
    };
    if (showCreators) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [showCreators]);

  const cleanTitle = item.title.trim();
  const galleryMedia = Array.isArray(item.media)
    ? item.media
        .map((m) => {
          const url = toAbsoluteImageUrl(m.url);
          return url ? { url, caption: m.caption || cleanTitle } : null;
        })
        .filter((m): m is { url: string; caption: string } => m !== null)
    : [];
  const primaryImage = toAbsoluteImageUrl(
    item.image_url || item.first_media_url,
  );
  const hasMultipleImages = galleryMedia.length > 1;
  const heroImageUrl =
    !hasMultipleImages && !heroImageFailed
      ? primaryImage || galleryMedia[0]?.url || null
      : null;

  const validFaqs = Array.isArray(item.faq)
    ? item.faq.filter((f) => f && f.question?.trim() && f.answer?.trim())
    : [];

  const validSources = Array.isArray(item.sources)
    ? item.sources.filter(Boolean)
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
          href="/islam/basic"
          className="hover:text-zinc-900 hover:underline dark:hover:text-zinc-100"
        >
          ইসলাম
        </Link>
        <span aria-hidden="true">/</span>
        <Link
          href="/islam/basic"
          className="hover:text-zinc-900 hover:underline dark:hover:text-zinc-100"
        >
          ইসলামের মৌলিক জ্ঞান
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
              <span className="inline-block rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 text-xs font-medium text-[var(--accent-ink)]">
                ইসলামের মৌলিক জ্ঞান
              </span>
              <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 sm:text-3xl">
                {cleanTitle}
              </h1>
            </div>

            {/* Preserve existing তথ্য প্রদানকারীগণ layout intact */}
            <div className="relative shrink-0" ref={creatorsRef}>
              <button
                type="button"
                onClick={() => setShowCreators(!showCreators)}
                className="rounded-lg p-2 transition hover:bg-zinc-400/25"
                aria-label="তথ্য প্রদানকারীগণ"
                aria-expanded={showCreators}
              >
                <FaUserPen className="size-5" aria-hidden="true" />
              </button>

              {showCreators && (
                <div className="absolute right-0 top-full z-50 mt-2 max-h-96 w-80 max-w-[calc(100vw-2rem)] space-y-3 overflow-y-auto rounded-2xl border border-zinc-400/25 p-4 backdrop-blur-xl">
                  <div>
                    <h3 className="font-medium">
                      তথ্য প্রদানকারীগণ ({creators.length})
                    </h3>
                    <p className="mt-0.5 text-xs opacity-70">
                      এই কন্টেন্ট তৈরিতে যারা অবদান রেখেছেন
                    </p>
                  </div>

                  {creators.length === 0 ? (
                    <p className="py-4 text-center text-sm opacity-60">
                      এখনো কোনো কন্ট্রিবিউটর পাওয়া যায়নি।
                    </p>
                  ) : (
                    creators.map((c) => (
                      <Link key={c.id} href={`/users/${encodeURIComponent(c.slug)}`}>
                        <div className="flex items-start gap-3 rounded-xl border border-zinc-400/25 bg-zinc-400/10 p-2 transition hover:bg-zinc-400/25">
                          <div className="relative">
                            {c.avatar_url ? (
                              <Image
                                src={c.avatar_url}
                                alt={c.name}
                                width={48}
                                height={48}
                                className="size-12 rounded-xl object-cover"
                              />
                            ) : (
                              <div className="flex size-12 items-center justify-center rounded-xl bg-zinc-400/15 text-sm font-medium">
                                {c.name?.charAt(0)}
                              </div>
                            )}
                            {c.is_online !== undefined && (
                              <span
                                className={`absolute bottom-0 right-0 size-2.5 rounded-full border-2 border-white dark:border-zinc-900 ${
                                  c.is_online ? "bg-green-500" : "bg-zinc-400"
                                }`}
                              />
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1">
                              <strong className="truncate text-sm">{c.name}</strong>
                              {(c.email_verified || c.is_verified) && (
                                <TbRosetteDiscountCheckFilled className="size-4 shrink-0 text-blue-600" />
                              )}
                            </div>
                            <p className="truncate text-xs opacity-70">
                              {c.profession || "কন্টেন্ট কন্ট্রিবিউটর"}
                            </p>
                            {(c.last_active_bn || c.last_active_at) && (
                              <p className="mt-0.5 text-xs opacity-60">
                                সর্বশেষ: {c.last_active_bn || c.last_active_at}
                              </p>
                            )}
                          </div>
                        </div>
                      </Link>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <div className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-400/10 px-2.5 py-1 text-xs text-zinc-600 dark:text-zinc-400">
              <Eye className="size-3.5" aria-hidden="true" />
              <ViewCounter
                type="basic_islam"
                slug={item.slug || slug}
                initial={Number(item.views_count ?? views ?? 0)}
                suffix=" ভিউ"
              />
            </div>

            <ArticleDateMeta
              createdAt={item.published_at || item.created_at}
              updatedAt={item.updated_at}
              sourceUrl={item.source_url}
              sourceName={item.source_name}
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

      {/* Main Content */}
      {item.description && (
        <section className="space-y-3">
          <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">
            বিস্তারিত বিবরণ
          </h2>
          <div
            className="prose max-w-none text-base leading-[1.75] dark:prose-invert"
            dangerouslySetInnerHTML={{
              __html: normalizeArticleHtml(item.description),
            }}
          />
        </section>
      )}

      {/* Sources (only when present) */}
      {validSources.length > 0 && (
        <section className="space-y-2.5 rounded-2xl border border-zinc-200/80 bg-zinc-400/5 p-4 dark:border-zinc-800/80 sm:p-5">
          <h2 className="text-base font-bold text-zinc-900 dark:text-zinc-100">
            তথ্যসূত্র ও রেফারেন্স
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
        itemId={item.id}
        initialLike={item.like_count ?? 0}
        initialDislike={item.dislike_count ?? 0}
        hasLike={item.has_like ?? false}
        hasDislike={item.has_dislike ?? false}
      />

      {/* Back Link */}
      <Link
        href="/islam/basic"
        className="inline-flex items-center gap-2 text-sm font-medium text-zinc-700 hover:text-[var(--accent-ink)] hover:underline dark:text-zinc-300"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        <span>ইসলামের মৌলিক জ্ঞান তালিকায় ফিরে যান</span>
      </Link>

      {item?.id ? (
        <CommentSection type={COMMENTABLE_TYPES.BASIC_ISLAM} id={item.id} />
      ) : null}
    </article>
  );
}
