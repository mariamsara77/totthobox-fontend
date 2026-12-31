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
import { normalizeArticleHtml } from "@/lib/content/paragraph-utils";
import { toAbsoluteImageUrl } from "@/lib/seo/image-seo";

export type SignMediaItem = {
  url: string;
  caption?: string | null;
};

export type SignFaqItem = {
  question: string;
  answer: string;
};

export type SignSourceItem =
  | string
  | {
      name?: string;
      title?: string;
      url?: string;
    };

export type SignCreator = {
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

export type SignCategoryMeta = {
  id?: number;
  name?: string | null;
  slug?: string | null;
};

export type SignRecord = {
  id: number;
  name: string;
  slug: string;
  description?: string | null;
  description_plain?: string | null;
  usage?: string | null;
  meaning?: string | null;
  image_url?: string | null;
  first_media_url?: string | null;
  media?: SignMediaItem[];
  faq?: SignFaqItem[] | null;
  sources?: SignSourceItem[] | null;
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
    category?: SignCategoryMeta | null;
    item: SignRecord;
    creators?: SignCreator[];
    views?: number;
  };
  categorySlug: string;
  signSlug: string;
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

export default function SignShowClient({
  initialData,
  categorySlug,
  signSlug,
}: Props) {
  const { category, item, creators = [], views = 0 } = initialData;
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

  const galleryMedia = Array.isArray(item.media)
    ? item.media
        .map((m) => {
          const url = toAbsoluteImageUrl(m.url);
          return url ? { url, caption: m.caption || item.name } : null;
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
    <article className="mx-auto w-full min-w-0 max-w-2xl space-y-6 overflow-x-clip p-4 sm:p-6">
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
          href="/signs"
          className="hover:text-zinc-900 hover:underline dark:hover:text-zinc-100"
        >
          চিহ্ন ও প্রতীক
        </Link>
        <span aria-hidden="true">/</span>
        <Link
          href={`/signs/${encodeURIComponent(categorySlug)}`}
          className="hover:text-zinc-900 hover:underline dark:hover:text-zinc-100"
        >
          {category?.name || categorySlug}
        </Link>
        <span aria-hidden="true">/</span>
        <span
          aria-current="page"
          className="truncate font-medium text-zinc-900 dark:text-zinc-100"
        >
          {item.name}
        </span>
      </nav>

      {/* Editorial Hero Header (collapses cleanly when image missing or fails) */}
      <header className="space-y-4 overflow-hidden rounded-2xl border border-zinc-200/80 bg-zinc-400/5 p-5 dark:border-zinc-800/80 sm:p-6">
        <div
          className={
            heroImageUrl
              ? "grid gap-5 sm:grid-cols-12 sm:items-center"
              : "flex items-start justify-between gap-4"
          }
        >
          {heroImageUrl && (
            <div className="relative mx-auto aspect-square w-40 shrink-0 overflow-hidden rounded-xl bg-white/80 p-2 dark:bg-zinc-900 sm:col-span-4 sm:w-full">
              <Image
                src={heroImageUrl}
                alt={item.name}
                fill
                priority
                sizes="(max-width: 640px) 160px, 200px"
                onError={() => setHeroImageFailed(true)}
                className="object-contain p-2"
              />
            </div>
          )}

          <div
            className={
              heroImageUrl
                ? "min-w-0 flex-1 space-y-2.5 sm:col-span-8"
                : "min-w-0 flex-1 space-y-2.5"
            }
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                {category?.name && (
                  <span className="inline-block rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 text-xs font-medium text-[var(--accent-ink)]">
                    {category.name}
                  </span>
                )}
              </div>

              {/* Preserve existing তথ্য প্রদানকারীগণ layout intact */}
              <div className="relative shrink-0" ref={creatorsRef}>
                <button
                  type="button"
                  onClick={() => setShowCreators(!showCreators)}
                  className="rounded-xl p-2 transition hover:bg-zinc-400/25"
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
                        <Link
                          key={c.id}
                          href={`/users/${encodeURIComponent(c.slug)}`}
                        >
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
                                <strong className="truncate text-sm">
                                  {c.name}
                                </strong>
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

            <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 sm:text-3xl">
              {item.name}
            </h1>

            {/* সরাসরি উত্তর — শুধুমাত্র API ফিল্ড থাকলে */}
            {item.name && category?.name && (
              <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm font-medium leading-relaxed text-emerald-800 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-300">
                <strong>{item.name}</strong> হলো একটি{" "}
                <strong>{category.name}</strong> শ্রেণির চিহ্ন।
              </p>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <div className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-400/10 px-2.5 py-1 text-xs text-zinc-600 dark:text-zinc-400">
                <Eye className="size-3.5" aria-hidden="true" />
                <ViewCounter
                  type="sign"
                  slug={item.slug || signSlug}
                  initial={Number(item.views_count ?? views ?? 0)}
                />
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Media Gallery (only when > 1 images) */}
      {hasMultipleImages && (
        <div className="overflow-hidden rounded-2xl">
          <MediaGallery media={galleryMedia} />
        </div>
      )}

      {/* Optional Meaning / Usage */}
      {(item.meaning?.trim() || item.usage?.trim()) && (
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {item.meaning?.trim() && (
            <div className="space-y-1.5 rounded-2xl border border-zinc-200/80 border-l-2 border-l-[var(--accent-primary)] bg-zinc-400/5 p-4 dark:border-zinc-800/80 dark:border-l-[var(--accent-primary)]">
              <h2 className="text-base font-bold text-zinc-900 dark:text-zinc-100">
                অর্থ
              </h2>
              <p className="text-sm leading-[1.75] text-zinc-700 dark:text-zinc-300">
                {item.meaning.trim()}
              </p>
            </div>
          )}
          {item.usage?.trim() && (
            <div className="space-y-1.5 rounded-2xl border border-zinc-200/80 border-l-2 border-l-[var(--accent-primary)] bg-zinc-400/5 p-4 dark:border-zinc-800/80 dark:border-l-[var(--accent-primary)]">
              <h2 className="text-base font-bold text-zinc-900 dark:text-zinc-100">
                ব্যবহার
              </h2>
              <p className="text-sm leading-[1.75] text-zinc-700 dark:text-zinc-300">
                {item.usage.trim()}
              </p>
            </div>
          )}
        </section>
      )}

      {/* Description */}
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
            তথ্যসূত্র
          </h2>
          <ul className="space-y-1.5 text-sm text-zinc-600 dark:text-zinc-400">
            {validSources.map((src, idx) => {
              if (typeof src === "string") return <li key={idx}>• {src}</li>;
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

      {/* Real FAQs (only when present) */}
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
        shareTitle={item.name}
      />

      {/* Back Link */}
      <Link
        href={`/signs/${encodeURIComponent(categorySlug)}`}
        className="inline-flex items-center gap-2 text-sm font-medium text-zinc-700 hover:text-[var(--accent-ink)] hover:underline dark:text-zinc-300"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        <span>{category?.name || "সাইন"} তালিকায় ফিরে যান</span>
      </Link>

      {item?.id ? (
        <CommentSection type={COMMENTABLE_TYPES.SIGN} id={item.id} />
      ) : null}
    </article>
  );
}
