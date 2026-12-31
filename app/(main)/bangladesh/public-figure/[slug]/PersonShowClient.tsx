"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft,
  Briefcase,
  Calendar,
  ChevronDown,
  ExternalLink,
  Eye,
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
import { stripHtmlToText } from "@/lib/seo/metadata-helpers";

export type PersonCategory = {
  id: number;
  name: string;
};

export type PersonCurrentRole = {
  title: string;
  from_year?: string | null;
  is_current?: boolean;
};

export type PersonHistoryItem = {
  title: string;
  is_current?: boolean;
  from_year?: string | null;
  to_year?: string | null;
};

export type PersonImageItem = {
  url: string;
  caption?: string | null;
};

export type PersonFaqItem = {
  question: string;
  answer: string;
};

export type PersonSourceItem =
  | string
  | {
      name?: string;
      title?: string;
      url?: string;
    };

export type PersonRecord = {
  id: number;
  name: string;
  slug: string;
  bio?: string | null;
  long_description?: string | null;
  image_url?: string | null;
  images?: PersonImageItem[];
  date_of_birth?: string | null;
  date_of_death?: string | null;
  categories?: PersonCategory[];
  current_role?: PersonCurrentRole | null;
  histories?: PersonHistoryItem[];
  faq?: PersonFaqItem[] | null;
  sources?: PersonSourceItem[] | null;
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
  person: PersonRecord;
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

export default function PersonShowClient({ person }: Props) {
  const [heroImageFailed, setHeroImageFailed] = useState(false);

  const displayName = person.name.trim();
  const bioHtml = person.bio?.trim() || person.long_description?.trim() || "";
  const extraLongHtml =
    person.bio?.trim() &&
    person.long_description?.trim() &&
    person.long_description.trim() !== person.bio.trim()
      ? person.long_description.trim()
      : "";
  const plainBio = stripHtmlToText(`${bioHtml} ${extraLongHtml}`);

  const cleanCategories = (person.categories ?? [])
    .map((cat) => ({ ...cat, name: cat.name.trim() }))
    .filter((cat) => cat.name.length > 0);

  const primaryImage = toAbsoluteImageUrl(person.image_url);
  const galleryMedia = Array.isArray(person.images)
    ? person.images
        .map((img) => {
          const url = toAbsoluteImageUrl(img.url);
          return url ? { url, caption: img.caption || displayName } : null;
        })
        .filter((m): m is { url: string; caption: string } => m !== null)
    : [];

  const hasMultipleImages = galleryMedia.length > 1;
  const heroImageUrl =
    !hasMultipleImages && !heroImageFailed
      ? primaryImage || galleryMedia[0]?.url || null
      : null;

  const validFaqs = Array.isArray(person.faq)
    ? person.faq.filter((f) => f && f.question?.trim() && f.answer?.trim())
    : [];

  const validSources = Array.isArray(person.sources)
    ? person.sources.filter(Boolean)
    : [];

  const personSchema = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: displayName,
    url: `https://totthobox.com/bangladesh/public-figure/${encodeURIComponent(person.slug)}`,
    ...(plainBio ? { description: plainBio } : {}),
    ...(primaryImage ? { image: primaryImage } : {}),
    ...(person.date_of_birth ? { birthDate: person.date_of_birth } : {}),
    ...(person.date_of_death ? { deathDate: person.date_of_death } : {}),
    ...(person.current_role?.title
      ? { jobTitle: person.current_role.title.trim() }
      : {}),
  };

  const reactions = {
    like_count: person.reactions?.like_count ?? 0,
    dislike_count: person.reactions?.dislike_count ?? 0,
    user_has_liked: person.reactions?.user_has_liked ?? false,
    user_has_disliked: person.reactions?.user_has_disliked ?? false,
  };

  const hasKeyFacts = Boolean(
    person.date_of_birth ||
      person.date_of_death ||
      person.current_role?.title,
  );

  return (
    <article className="mx-auto w-full min-w-0 max-w-3xl space-y-6 overflow-x-clip px-4 py-6 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(personSchema),
        }}
      />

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
          href="/bangladesh/public-figure"
          className="hover:text-zinc-900 hover:underline dark:hover:text-zinc-100"
        >
          বিশিষ্ট ব্যক্তিবর্গ
        </Link>
        <span aria-hidden="true">/</span>
        <span
          aria-current="page"
          className="truncate font-medium text-zinc-900 dark:text-zinc-100"
        >
          {displayName}
        </span>
      </nav>

      {/* Portrait / Editorial Hero Header */}
      <header className="rounded-2xl border border-zinc-200/80 bg-zinc-400/5 p-5 dark:border-zinc-800/80 sm:p-6">
        <div
          className={
            heroImageUrl
              ? "grid gap-5 sm:grid-cols-12 sm:items-start"
              : "flex items-start justify-between gap-4"
          }
        >
          {heroImageUrl && (
            <div className="relative aspect-[4/5] w-full max-w-52 shrink-0 overflow-hidden rounded-xl bg-zinc-400/10 sm:col-span-4 sm:max-w-none">
              <Image
                src={heroImageUrl}
                alt={`${displayName} এর প্রতিকৃতি`}
                fill
                priority
                sizes="(max-width: 640px) 208px, 240px"
                onError={() => setHeroImageFailed(true)}
                className="object-cover object-[50%_20%]"
              />
            </div>
          )}

          <div
            className={
              heroImageUrl
                ? "flex min-w-0 flex-1 flex-col gap-3 sm:col-span-8"
                : "min-w-0 flex-1 space-y-3"
            }
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                {cleanCategories.map((cat) => (
                  <span
                    key={cat.id}
                    className="inline-block rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 text-xs font-medium text-[var(--accent-ink)]"
                  >
                    {cat.name}
                  </span>
                ))}
                {person.current_role?.is_current && (
                  <span className="inline-block rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                    বর্তমানে কর্মরত
                  </span>
                )}
              </div>

              {/* Preserve existing তথ্য প্রদানকারীগণ layout intact */}
              <CreatorList type="people" id={person.id} />
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 sm:text-3xl">
              {displayName}
            </h1>

            {hasKeyFacts && (
              <dl className="space-y-1.5 text-xs text-zinc-600 dark:text-zinc-400 sm:text-sm">
                {person.current_role?.title && (
                  <div className="flex items-center gap-2">
                    <Briefcase className="size-4 shrink-0 opacity-75" aria-hidden="true" />
                    <dt className="sr-only">বর্তমান পদবি</dt>
                    <dd>
                      {person.current_role.title}
                      {person.current_role.from_year && (
                        <span> • {person.current_role.from_year} থেকে</span>
                      )}
                    </dd>
                  </div>
                )}
                {(person.date_of_birth || person.date_of_death) && (
                  <div className="flex items-center gap-2">
                    <Calendar className="size-4 shrink-0 opacity-75" aria-hidden="true" />
                    <dt className="sr-only">জীবনকাল</dt>
                    <dd>
                      {person.date_of_birth ? `জন্ম: ${person.date_of_birth}` : ""}
                      {person.date_of_birth && person.date_of_death ? " • " : ""}
                      {person.date_of_death ? `প্রয়াণ: ${person.date_of_death}` : ""}
                    </dd>
                  </div>
                )}
              </dl>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <div className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-400/10 px-2.5 py-1 text-xs text-zinc-600 dark:text-zinc-400">
                <Eye className="size-3.5" aria-hidden="true" />
                <ViewCounter
                  type="person"
                  slug={person.slug}
                  initial={person.views_count ?? 0}
                />
              </div>
              <ArticleDateMeta
                createdAt={person.published_at || person.created_at}
                updatedAt={person.updated_at}
                sourceUrl={person.source_url}
                sourceName={person.source_name}
              />
            </div>
          </div>
        </div>
      </header>

      {/* Additional Images Gallery (only when > 1 valid image) */}
      {hasMultipleImages && (
        <div className="overflow-hidden rounded-2xl">
          <MediaGallery media={galleryMedia} />
        </div>
      )}

      {/* Biography */}
      {bioHtml && (
        <section className="space-y-3">
          <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">
            জীবনী ও পরিচিতি
          </h2>
          <div
            className="prose max-w-none text-base leading-[1.75] dark:prose-invert"
            dangerouslySetInnerHTML={{
              __html: normalizeArticleHtml(bioHtml),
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

      {/* Career History Timeline */}
      {person.histories && person.histories.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">
            কর্মজীবন ও অবদান
          </h2>
          <ul className="divide-y divide-zinc-200/80 rounded-2xl border border-zinc-200/80 bg-zinc-400/5 dark:divide-zinc-800/80 dark:border-zinc-800/80">
            {person.histories.map((h, i) => (
              <li
                key={i}
                className="flex flex-wrap items-center justify-between gap-2 px-4 py-3"
              >
                <div className="flex min-w-0 items-center gap-2">
                  {h.is_current && (
                    <span className="shrink-0 rounded-md bg-emerald-500/15 px-2 py-0.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                      বর্তমান
                    </span>
                  )}
                  <span className="truncate text-sm font-medium text-zinc-900 dark:text-zinc-100">
                    {h.title}
                  </span>
                </div>
                {(h.from_year || h.to_year || h.is_current) && (
                  <span className="shrink-0 text-xs text-zinc-500 dark:text-zinc-400">
                    {h.from_year ?? "—"}
                    {h.to_year
                      ? ` – ${h.to_year}`
                      : h.is_current
                        ? " – বর্তমান"
                        : ""}
                  </span>
                )}
              </li>
            ))}
          </ul>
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
        personId={person.id}
        initialData={{
          reactions,
          title: displayName,
          slug: person.slug,
        }}
      />

      {/* Back Link */}
      <Link
        href="/bangladesh/public-figure"
        className="inline-flex items-center gap-2 text-sm font-medium text-zinc-700 hover:text-[var(--accent-ink)] hover:underline dark:text-zinc-300"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        <span>বিশিষ্ট ব্যক্তিবর্গের ডিরেক্টরিতে ফিরে যান</span>
      </Link>

      <CommentSection type={COMMENTABLE_TYPES.PERSON} id={person.id} />
    </article>
  );
}
