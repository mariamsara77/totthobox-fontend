"use client";

import Link from "next/link";
import { ArrowLeft, Eye, MapPin, ChevronDown } from "lucide-react";
import InteractiveActions from "./InteractiveActions";
import MediaGallery from "@/components/MediaGallery";
import CommentSection from "@/components/comments/CommentSection";
import CreatorList from "@/components/creators/CreatorList";
import { ViewCounter } from "@/components/tracking/ViewCounter";
import { COMMENTABLE_TYPES } from "@/config/commentables";
import ArticleDateMeta from "@/components/ArticleDateMeta";
import { normalizeArticleHtml } from "@/lib/content/paragraph-utils";

type Tourism = {
  id: number;
  title: string;
  slug: string;
  tourism_type?: string;
  type_label?: string;
  description?: string;
  image_url?: string;
  images?: { url: string; caption?: string }[];
  map?: string;
  thana?: string;
  district?: string;
  division?: string;
  views_count?: number;
  created_at?: string | null;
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
  tourism: Tourism;
};

function getExcerpt(value: string, maxLength: number): string {
  if (value.length <= maxLength) return value;
  const candidate = value.slice(0, maxLength);
  const lastSpace = candidate.lastIndexOf(" ");
  const excerpt = lastSpace > Math.floor(maxLength * 0.7) ? candidate.slice(0, lastSpace) : candidate;
  return `${excerpt.trimEnd()}...`;
}

export default function TourismShowClient({ tourism }: Props) {
  const reactions = {
    like_count: tourism.reactions?.like_count ?? tourism.like_count ?? 0,
    dislike_count:
      tourism.reactions?.dislike_count ?? tourism.dislike_count ?? 0,
    user_has_liked:
      tourism.reactions?.user_has_liked ?? tourism.has_like ?? false,
    user_has_disliked:
      tourism.reactions?.user_has_disliked ?? tourism.has_dislike ?? false,
  };

  const location = [tourism.thana, tourism.district, tourism.division]
    .filter(Boolean)
    .join(" • ");

  const plainDescription = (tourism.description || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();

  const descriptionExcerpt =
    plainDescription.length > 320
      ? getExcerpt(plainDescription, 320)
      : plainDescription;



  // ✅ Holiday পেজের exact প্যাটার্ন (Multiple + Single image support)
  const media =
    tourism.images && tourism.images.length > 0
      ? tourism.images.map((img: any) => ({
          url: img.url,
          caption: img.caption || tourism.title,
        }))
      : tourism.image_url
        ? [
            {
              url: tourism.image_url,
              caption: tourism.title,
            },
          ]
        : [];

  return (
    <div className="max-w-2xl mx-auto space-y-6 p-4 sm:p-6">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-400">
        <Link href="/" className="hover:text-zinc-900 dark:hover:text-zinc-100 hover:underline">
          হোম
        </Link>
        <span aria-hidden="true">/</span>
        <Link href="/bangladesh/tourism" className="hover:text-zinc-900 dark:hover:text-zinc-100 hover:underline">
          পর্যটন কেন্দ্র
        </Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page" className="truncate font-medium text-zinc-900 dark:text-zinc-100">{tourism.title}</span>
      </nav>

      {/* Header */}
      <header className="flex items-start justify-between gap-4">
        <div className="flex-1 space-y-2">
          {tourism.type_label && (
            <span className="inline-block px-2.5 py-1 rounded-md text-xs bg-zinc-400/10">
              {tourism.type_label}
            </span>
          )}

          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            {tourism.title}
          </h1>

          {location && (
            <p className="text-sm flex items-center gap-1.5 opacity-80">
              <MapPin className="w-4 h-4 shrink-0" />
              {location}
            </p>
          )}

          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs bg-zinc-400/10">
            <Eye className="w-3.5 h-3.5" />
            <ViewCounter
              type="tourism"
              slug={tourism.slug}
              initial={tourism.views_count ?? 0}
            />
          </div>

          <ArticleDateMeta
            createdAt={tourism.created_at}
            updatedAt={tourism.updated_at}
            sourceUrl={tourism.source_url}
            sourceName={tourism.source_name}
          />
        </div>

        {/* Creators */}
        <CreatorList type="tourism-bd" id={tourism.id} />
      </header>

      {/* ✅ Media Gallery - Multiple + Single Image (Holiday style) */}
      {media.length > 0 && (
        <div className="rounded-2xl overflow-hidden">
          <MediaGallery media={media} />
        </div>
      )}

      {/* Description */}
      <section className="space-y-3">
        <h2 className="text-lg font-bold">বিস্তারিত বিবরণ</h2>
        {tourism.description ? (
          <div
            className="prose dark:prose-invert max-w-none text-base leading-[1.8]"
            dangerouslySetInnerHTML={{ __html: normalizeArticleHtml(tourism.description) }}
          />
        ) : (
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            এই স্থানের বিস্তারিত বিবরণ এখনো যোগ করা হয়নি।
          </p>
        )}
      </section>

      {/* Like / Dislike / Share */}
      <InteractiveActions
        tourismId={tourism.id}
        initialData={{
          reactions,
          title: tourism.title,
          slug: tourism.slug,
        }}
      />

      {/* Back */}
      <Link
        href="/bangladesh/tourism"
        className="inline-flex items-center gap-2 text-sm hover:underline"
      >
        <ArrowLeft className="w-4 h-4" />
        পর্যটন কেন্দ্র তালিকায় ফিরে যান
      </Link>

      {/* About */}
      <section className="rounded-2xl bg-zinc-400/10 p-5 space-y-3">
        <h2 className="text-lg font-bold">{tourism.title} সম্পর্কে</h2>
        <div className="text-sm leading-relaxed space-y-2 opacity-90">
          <p>
            <strong>{tourism.title}</strong> বাংলাদেশের একটি দর্শনীয় স্থান।
            {tourism.type_label && (
              <>
                {" "}
                এটি <strong>{tourism.type_label}</strong> ধরনের পর্যটন কেন্দ্র।
              </>
            )}
            {location && (
              <>
                {" "}
                এটি <strong>{location}</strong> এলাকায় অবস্থিত।
              </>
            )}
          </p>
          {descriptionExcerpt && <p>{descriptionExcerpt}</p>}
          {!descriptionExcerpt && (
            <p>
              এই স্থানের বিস্তারিত তথ্য এখনো যোগ করা হয়নি।
            </p>
          )}
        </div>
      </section>

      {/* FAQ */}
      <section className="space-y-3">
        <h2 className="text-lg font-bold">প্রায়শই জিজ্ঞাসিত প্রশ্ন</h2>

        <details className="group rounded-xl bg-zinc-400/10 overflow-hidden">
          <summary className="flex items-center justify-between cursor-pointer px-4 py-3 list-none hover:bg-zinc-400/15 transition">
            <span className="text-sm font-medium">{tourism.title} কী?</span>
            <ChevronDown className="w-4 h-4 group-open:rotate-180 transition shrink-0" />
          </summary>
          <div className="px-4 pb-4 text-sm leading-relaxed border-t border-zinc-400/20 pt-3 opacity-90">
            {descriptionExcerpt ||
              "এই স্থানের বিস্তারিত তথ্য এখনো যোগ করা হয়নি।"}
          </div>
        </details>

        <details className="group rounded-xl bg-zinc-400/10 overflow-hidden">
          <summary className="flex items-center justify-between cursor-pointer px-4 py-3 list-none hover:bg-zinc-400/15 transition">
            <span className="text-sm font-medium">
              অন্যান্য পর্যটন কেন্দ্র কোথায় দেখব?
            </span>
            <ChevronDown className="w-4 h-4 group-open:rotate-180 transition shrink-0" />
          </summary>
          <div className="px-4 pb-4 text-sm leading-relaxed border-t border-zinc-400/20 pt-3 opacity-90">
            <Link href="/bangladesh/tourism" className="underline">
              পর্যটন কেন্দ্র
            </Link>{" "}
            তালিকায় ফিরে গিয়ে অন্যান্য স্থান দেখতে পারবেন।
          </div>
        </details>
      </section>

      <CommentSection type={COMMENTABLE_TYPES.TOURISM_BD} id={tourism.id} />
    </div>
  );
}
