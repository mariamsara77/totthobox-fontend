"use client";

import Link from "next/link";
import { ArrowLeft, Eye, ChevronDown, Map } from "lucide-react";
import InteractiveActions from "./InteractiveActions";
import MediaGallery from "@/components/MediaGallery";
import CommentSection from "@/components/comments/CommentSection";
import CreatorList from "@/components/creators/CreatorList";
import { ViewCounter } from "@/components/tracking/ViewCounter";
import { COMMENTABLE_TYPES } from "@/config/commentables";
import ArticleDateMeta from "@/components/ArticleDateMeta";
import { normalizeArticleHtml } from "@/lib/content/paragraph-utils";

type Intro = {
  id: number;
  title: string;
  slug: string;
  intro_category?: string;
  description?: string;
  image_url?: string;
  images?: { url: string; caption?: string }[];
  views_count?: number;
  created_at?: string | null;
  updated_at?: string | null;
  source_url?: string | null;
  source_name?: string | null;
  reactions?: {
    like_count: number;
    dislike_count: number;
    user_has_liked: boolean;
    user_has_disliked: boolean;
  };
  like_count?: number;
  dislike_count?: number;
  has_like?: boolean;
  has_dislike?: boolean;
};

type Props = {
  intro: Intro;
};

function getExcerpt(value: string, maxLength: number): string {
  if (value.length <= maxLength) return value;
  const candidate = value.slice(0, maxLength);
  const lastSpace = candidate.lastIndexOf(" ");
  const excerpt = lastSpace > Math.floor(maxLength * 0.7) ? candidate.slice(0, lastSpace) : candidate;
  return `${excerpt.trimEnd()}...`;
}
export default function IntroductionShowClient({ intro }: Props) {
  const plainDescription = (intro.description || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();

  const descriptionExcerpt =
    plainDescription.length > 320
      ? getExcerpt(plainDescription, 320)
      : plainDescription;

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "হোম",
        item: "https://totthobox.com/",
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "বাংলাদেশের পরিচিতি",
        item: "https://totthobox.com/bangladesh/introduction",
      },
      {
        "@type": "ListItem",
        position: 3,
        name: intro.title,
        item: `https://totthobox.com/bangladesh/introduction/${encodeURIComponent(intro.slug)}`,
      },
    ],
  };

  const reactions = {
    like_count: intro.reactions?.like_count ?? intro.like_count ?? 0,
    dislike_count: intro.reactions?.dislike_count ?? intro.dislike_count ?? 0,
    user_has_liked: intro.reactions?.user_has_liked ?? intro.has_like ?? false,
    user_has_disliked:
      intro.reactions?.user_has_disliked ?? intro.has_dislike ?? false,
  };

  // MediaGallery - Single + Multiple support (Tourism style)
  const media =
    intro.images && intro.images.length > 0
      ? intro.images.map((img: any) => ({
          url: img.url,
          caption: img.caption || intro.title,
        }))
      : intro.image_url
        ? [{ url: intro.image_url, caption: intro.title }]
        : [];

  return (
    <div className="max-w-2xl mx-auto space-y-6 p-4 sm:p-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbSchema),
        }}
      />
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-400">
        <Link href="/" className="hover:text-zinc-900 dark:hover:text-zinc-100 hover:underline">
          হোম
        </Link>
        <span aria-hidden="true">/</span>
        <Link href="/bangladesh/introduction" className="hover:text-zinc-900 dark:hover:text-zinc-100 hover:underline">
          বাংলাদেশের পরিচিতি
        </Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page" className="truncate font-medium text-zinc-900 dark:text-zinc-100">{intro.title}</span>
      </nav>

      {/* Header */}
      <header className="flex items-start justify-between gap-4">
        <div className="flex-1 space-y-2">
          {intro.intro_category && (
            <span className="inline-block px-2.5 py-1 rounded-md text-xs bg-zinc-400/10">
              {intro.intro_category}
            </span>
          )}

          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            {intro.title}
          </h1>

          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            বাংলাদেশের পরিচিতি · বিস্তারিত তথ্য
          </p>

          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs bg-zinc-400/10">
            <Eye className="w-3.5 h-3.5" />
            <ViewCounter
              type="intro"
              slug={intro.slug}
              initial={intro.views_count ?? 0}
            />
          </div>

          <ArticleDateMeta
            createdAt={intro.created_at}
            updatedAt={intro.updated_at}
            sourceUrl={intro.source_url}
            sourceName={intro.source_name}
          />
        </div>

        {/* Creators */}
        <CreatorList type="intro-bd" id={intro.id} />
      </header>

      {/* Media Gallery */}
      {media.length > 0 ? (
        <div className="rounded-2xl overflow-hidden">
          <MediaGallery media={media} />
        </div>
      ) : (
        <p className="text-sm opacity-60">কোনো ছবি নেই</p>
      )}

      {/* Description */}
      <section className="space-y-3">
        <h2 className="text-lg font-bold">বিস্তারিত বিবরণ</h2>
        {intro.description ? (
          <div
            className="prose dark:prose-invert max-w-none text-base leading-[1.8]"
            dangerouslySetInnerHTML={{ __html: normalizeArticleHtml(intro.description) }}
          />
        ) : (
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            এই তথ্যের বিস্তারিত বিবরণ এখনো যোগ করা হয়নি।
          </p>
        )}
      </section>

      {/* Like / Dislike / Share */}
      <InteractiveActions
        introId={intro.id}
        initialData={{
          reactions,
          title: intro.title,
          slug: intro.slug,
        }}
      />

      {/* Back */}
      <Link
        href="/bangladesh/introduction"
        className="inline-flex items-center gap-2 text-sm hover:underline"
      >
        <ArrowLeft className="w-4 h-4" />
        বাংলাদেশের পরিচিতি তালিকায় ফিরে যান
      </Link>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbSchema),
        }}
      />

      {/* About Section (AdSense friendly) */}
      <section className="rounded-2xl bg-zinc-400/10 p-5 space-y-3">
        <h2 className="text-lg font-bold">{intro.title} সম্পর্কে</h2>
        <div className="text-sm leading-relaxed space-y-2 opacity-90">
          {intro.intro_category && (
            <p>
              <strong>{intro.title}</strong> ক্যাটাগরি: {intro.intro_category}.
            </p>
          )}
          {descriptionExcerpt && <p>{descriptionExcerpt}</p>}
          {!descriptionExcerpt && (
            <p>এই তথ্যের বিস্তারিত বিবরণ এখনো যোগ করা হয়নি।</p>
          )}
        </div>
      </section>

      {/* FAQ */}
      <section className="space-y-3">
        <h2 className="text-lg font-bold">প্রায়শই জিজ্ঞাসিত প্রশ্ন</h2>

        <details className="group rounded-xl bg-zinc-400/10 overflow-hidden">
          <summary className="flex items-center justify-between cursor-pointer px-4 py-3 list-none hover:bg-zinc-400/15 transition">
            <span className="text-sm font-medium">{intro.title} কী?</span>
            <ChevronDown className="w-4 h-4 group-open:rotate-180 transition shrink-0" />
          </summary>
          <div className="px-4 pb-4 text-sm leading-relaxed border-t border-zinc-400/20 pt-3 opacity-90">
            {descriptionExcerpt ||
              "এই তথ্যের বিস্তারিত বিবরণ এখনো যোগ করা হয়নি।"}
          </div>
        </details>

        <details className="group rounded-xl bg-zinc-400/10 overflow-hidden">
          <summary className="flex items-center justify-between cursor-pointer px-4 py-3 list-none hover:bg-zinc-400/15 transition">
            <span className="text-sm font-medium">
              অন্যান্য তথ্য কোথায় পাব?
            </span>
            <ChevronDown className="w-4 h-4 group-open:rotate-180 transition shrink-0" />
          </summary>
          <div className="px-4 pb-4 text-sm leading-relaxed border-t border-zinc-400/20 pt-3 opacity-90">
            <Link href="/bangladesh/introduction" className="underline">
              বাংলাদেশের পরিচিতি
            </Link>{" "}
            তালিকায় ফিরে গিয়ে অন্যান্য তথ্য দেখতে পারবেন।
          </div>
        </details>
      </section>

      <CommentSection type={COMMENTABLE_TYPES.INTRO_BD} id={intro.id} />
    </div>
  );
}
