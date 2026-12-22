"use client";

import Link from "next/link";
import {
  ArrowLeft,
  Eye,
  Calendar,
  ChevronDown,
  Star,
  Clock,
} from "lucide-react";
import InteractiveActions from "./InteractiveActions";
import MediaGallery from "@/components/MediaGallery";
import CommentSection from "@/components/comments/CommentSection";
import CreatorList from "@/components/creators/CreatorList";
import { ViewCounter } from "@/components/tracking/ViewCounter";
import { COMMENTABLE_TYPES } from "@/config/commentables";
import ArticleDateMeta from "@/components/ArticleDateMeta";
import { normalizeArticleHtml } from "@/lib/content/paragraph-utils";

type History = {
  id: number;
  title: string;
  slug: string;
  era?: string;
  start_year?: string | number;
  end_year?: string | number;
  division?: string;
  district?: string;
  thana?: string;
  is_featured?: boolean;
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
};

type Props = {
  history: History;
};

function getPlainText(value?: string): string {
  return (value || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function getExcerpt(value: string, maxLength: number): string {
  if (value.length <= maxLength) return value;
  const candidate = value.slice(0, maxLength);
  const lastSpace = candidate.lastIndexOf(" ");
  const excerpt =
    lastSpace > Math.floor(maxLength * 0.7)
      ? candidate.slice(0, lastSpace)
      : candidate;
  return `${excerpt.trimEnd()}...`;
}

export default function HistoryShowClient({ history }: Props) {
  const descriptionText = getPlainText(history.description);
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
        name: "বাংলাদেশের ইতিহাস",
        item: "https://totthobox.com/bangladesh/history",
      },
      {
        "@type": "ListItem",
        position: 3,
        name: history.title,
      },
    ],
  };

  const reactions = {
    like_count: history.reactions?.like_count ?? 0,
    dislike_count: history.reactions?.dislike_count ?? 0,
    user_has_liked: history.reactions?.user_has_liked ?? false,
    user_has_disliked: history.reactions?.user_has_disliked ?? false,
  };

  // MediaGallery - Single + Multiple support
  const media =
    history.images && history.images.length > 0
      ? history.images.map((img: any) => ({
          url: img.url,
          caption: img.caption || history.title,
        }))
      : history.image_url
        ? [{ url: history.image_url, caption: history.title }]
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
      <nav
        aria-label="Breadcrumb"
        className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-400"
      >
        <Link
          href="/"
          className="hover:text-zinc-900 dark:hover:text-zinc-100 hover:underline"
        >
          হোম
        </Link>
        <span aria-hidden="true">/</span>
        <Link
          href="/bangladesh/history"
          className="hover:text-zinc-900 dark:hover:text-zinc-100 hover:underline"
        >
          বাংলাদেশের ইতিহাস
        </Link>
        <span aria-hidden="true">/</span>
        <span
          aria-current="page"
          className="truncate font-medium text-zinc-900 dark:text-zinc-100"
        >
          {history.title}
        </span>
      </nav>

      {/* Header */}
      <header className="flex items-start justify-between gap-4">
        <div className="flex-1 space-y-2">
          <div className="flex flex-wrap gap-2">
            <span className="inline-block px-2.5 py-1 rounded-md text-xs bg-zinc-400/10">
              ইতিহাস ও ঐতিহ্য
            </span>
            {history.is_featured && (
              <span className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-md bg-[var(--accent-soft)] text-[var(--accent-ink)]">
                <Star className="w-3 h-3" />
                Featured
              </span>
            )}
            {history.era && (
              <span className="inline-block px-2.5 py-1 rounded-md text-xs bg-zinc-400/10">
                {history.era}
              </span>
            )}
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            {history.title}
          </h1>

          {(history.start_year || history.end_year) && (
            <p className="text-sm flex items-center gap-1.5 opacity-80">
              <Calendar className="w-4 h-4 shrink-0" />
              {history.start_year ?? "?"} – {history.end_year ?? "?"}
            </p>
          )}

          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs bg-zinc-400/10">
            <Eye className="w-3.5 h-3.5" />
            <ViewCounter
              type="history"
              slug={history.slug}
              initial={history.views_count ?? 0}
            />
          </div>

          <ArticleDateMeta
            createdAt={history.created_at}
            updatedAt={history.updated_at}
            sourceUrl={history.source_url}
            sourceName={history.source_name}
          />
        </div>

        {/* Creators */}
        <CreatorList type="history-bd" id={history.id} />
      </header>

      {/* Media Gallery */}
      {media.length > 0 && (
        <div className="rounded-2xl overflow-hidden">
          <MediaGallery media={media} />
        </div>
      )}

      {/* Era & Year Info Card */}
      {(history.era || history.start_year || history.end_year) && (
        <div className="rounded-2xl bg-zinc-400/10 p-4 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          {history.era && (
            <div>
              <p className="text-xs opacity-70 mb-1 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" />
                যুগ / Era
              </p>
              <p className="font-medium">{history.era}</p>
            </div>
          )}
          {(history.start_year || history.end_year) && (
            <div>
              <p className="text-xs opacity-70 mb-1 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />
                সময়কাল
              </p>
              <p className="font-medium">
                {history.start_year ?? "?"} – {history.end_year ?? "?"}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Description */}
      <section className="space-y-3">
        <h2 className="text-lg font-bold">বিস্তারিত বিবরণ</h2>
        {history.description ? (
          <div
            className="prose dark:prose-invert max-w-none text-base leading-[1.8]"
            dangerouslySetInnerHTML={{
              __html: normalizeArticleHtml(history.description),
            }}
          />
        ) : (
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            এই স্থানের বিস্তারিত বিবরণ এখনো যোগ করা হয়নি।
          </p>
        )}
      </section>

      {/* Like / Dislike / Share */}
      <InteractiveActions
        historyId={history.id}
        initialData={{
          reactions,
          title: history.title,
          slug: history.slug,
        }}
      />

      {/* Back */}
      <Link
        href="/bangladesh/history"
        className="inline-flex items-center gap-2 text-sm hover:underline"
      >
        <ArrowLeft className="w-4 h-4" />
        ইতিহাস ও ঐতিহ্য তালিকায় ফিরে যান
      </Link>

      {/* Related Bangladesh Knowledge Links */}
      <section
        aria-label="সংশ্লিষ্ট বাংলাদেশ তথ্য"
        className="rounded-2xl bg-zinc-400/10 p-5 space-y-3"
      >
        <h2 className="text-base font-bold">সংশ্লিষ্ট বাংলাদেশ তথ্য</h2>
        <div className="flex flex-wrap gap-2 text-xs">
          <Link
            href="/bangladesh/history"
            className="rounded-lg border border-zinc-200 px-3 py-1.5 hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
          >
            বাংলাদেশের ইতিহাস
          </Link>
          <Link
            href="/bangladesh/tourism"
            className="rounded-lg border border-zinc-200 px-3 py-1.5 hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
          >
            পর্যটন কেন্দ্র
          </Link>
          <Link
            href="/bangladesh/establishment"
            className="rounded-lg border border-zinc-200 px-3 py-1.5 hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
          >
            জাতীয় স্থাপনা
          </Link>
          <Link
            href="/bangladesh/public-figure"
            className="rounded-lg border border-zinc-200 px-3 py-1.5 hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
          >
            বিশিষ্ট ব্যক্তিত্ব
          </Link>
          <Link
            href="/bangladesh/introduction"
            className="rounded-lg border border-zinc-200 px-3 py-1.5 hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
          >
            বাংলাদেশ পরিচিতি
          </Link>
        </div>
      </section>

      <CommentSection type={COMMENTABLE_TYPES.HISTORY_BD} id={history.id} />
    </div>
  );
}
