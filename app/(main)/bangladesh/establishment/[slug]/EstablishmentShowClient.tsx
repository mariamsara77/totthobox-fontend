"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ChevronDown, ExternalLink, Eye, MapPin } from "lucide-react";

import InteractiveActions from "./InteractiveActions";
import MediaGallery from "@/components/MediaGallery";
import CommentSection from "@/components/comments/CommentSection";
import CreatorList from "@/components/creators/CreatorList";
import { ViewCounter } from "@/components/tracking/ViewCounter";
import { COMMENTABLE_TYPES } from "@/config/commentables";
import type { Establishment } from "@/types/establishment";
import ArticleDateMeta from "@/components/ArticleDateMeta";
import { normalizeArticleHtml } from "@/lib/content/paragraph-utils";
import { toAbsoluteImageUrl } from "@/lib/seo/image-seo";

type Props = {
  establishment: Establishment;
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

export default function EstablishmentShowClient({ establishment }: Props) {
  const [heroImageFailed, setHeroImageFailed] = useState(false);

  const cleanTitle = establishment.title.trim();

  const reactions = {
    like_count: establishment.reactions?.like_count ?? 0,
    dislike_count: establishment.reactions?.dislike_count ?? 0,
    user_has_liked: establishment.reactions?.user_has_liked ?? false,
    user_has_disliked: establishment.reactions?.user_has_disliked ?? false,
  };

  // Location display strictly from verified non-null API fields
  const cleanThana = establishment.thana?.trim() || null;
  const cleanDistrict = establishment.district?.trim() || null;
  const cleanDivision = establishment.division?.trim() || null;
  const location = [cleanThana, cleanDistrict, cleanDivision]
    .filter(Boolean)
    .join(" • ");

  const primaryImage = toAbsoluteImageUrl(establishment.image_url);
  const galleryMedia = Array.isArray(establishment.images)
    ? establishment.images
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
    establishment.description?.trim() ||
    establishment.long_description?.trim() ||
    "";
  const extraLongHtml =
    establishment.description?.trim() &&
    establishment.long_description?.trim() &&
    establishment.long_description.trim() !== establishment.description.trim()
      ? establishment.long_description.trim()
      : "";

  const validFaqs = Array.isArray(establishment.faq)
    ? establishment.faq.filter(
        (f) => f && f.question?.trim() && f.answer?.trim(),
      )
    : [];

  const validSources = Array.isArray(establishment.sources)
    ? establishment.sources.filter(Boolean)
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
          href="/bangladesh/establishment"
          className="hover:text-zinc-900 hover:underline dark:hover:text-zinc-100"
        >
          স্থাপনা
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
              {establishment.type_label && (
                <span className="inline-block rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 text-xs font-medium text-[var(--accent-ink)]">
                  {establishment.type_label}
                </span>
              )}

              <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 sm:text-3xl">
                {cleanTitle}
              </h1>

              {/* সরাসরি উত্তর — শুধুমাত্র যখন লোকেশন ডেটা আছে */}
              {(cleanThana || cleanDistrict) && (
                <p className="rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-2.5 text-sm font-medium leading-relaxed text-blue-800 dark:border-blue-800/60 dark:bg-blue-950/40 dark:text-blue-300">
                  <strong>{cleanTitle}</strong>{" "}
                  {cleanDistrict ? `${cleanDistrict}` : ""}
                  {cleanThana ? `, ${cleanThana}` : ""}
                  {cleanDivision ? `, ${cleanDivision}` : ""}{" "}
                  এলাকায় অবস্থিত।
                </p>
              )}

              {location && (
                <p className="flex items-center gap-1.5 text-sm text-zinc-600 dark:text-zinc-400">
                  <MapPin className="size-4 shrink-0" aria-hidden="true" />
                  <span>{location}</span>
                </p>
              )}
            </div>

            {/* Preserve existing তথ্য প্রদানকারীগণ layout intact */}
            <CreatorList type="establishment-bd" id={establishment.id} />
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <div className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-400/10 px-2.5 py-1 text-xs text-zinc-600 dark:text-zinc-400">
              <Eye className="size-3.5" aria-hidden="true" />
              <ViewCounter
                type="establishment"
                slug={establishment.slug}
                initial={establishment.views_count ?? 0}
              />
            </div>

            <ArticleDateMeta
              createdAt={establishment.published_at || establishment.created_at}
              updatedAt={establishment.updated_at}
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

      {/* Description */}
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
        establishmentId={establishment.id}
        initialData={{
          reactions,
          title: cleanTitle,
          slug: establishment.slug,
        }}
      />

      {/* Back Link */}
      <Link
        href="/bangladesh/establishment"
        className="inline-flex items-center gap-2 text-sm font-medium text-zinc-700 hover:text-[var(--accent-ink)] hover:underline dark:text-zinc-300"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        <span>স্থাপনা তালিকায় ফিরে যান</span>
      </Link>

      <CommentSection
        type={COMMENTABLE_TYPES.ESTABLISHMENT_BD}
        id={establishment.id}
      />
    </article>
  );
}
