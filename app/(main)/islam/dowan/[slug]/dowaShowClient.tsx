"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, Eye, Pause, Play, Star } from "lucide-react";
import InteractiveActions from "./InteractiveActions";
import MediaGallery from "@/components/MediaGallery";
import CommentSection from "@/components/comments/CommentSection";
import { ViewCounter } from "@/components/tracking/ViewCounter";
import { COMMENTABLE_TYPES } from "@/config/commentables";
import ArticleDateMeta from "@/components/ArticleDateMeta";
import { toAbsoluteImageUrl } from "@/lib/seo/image-seo";

export type DowaMediaItem = {
  url: string;
  caption?: string | null;
};

export type DowaRecord = {
  id: number;
  slug?: string;
  bangla_name: string;
  title?: string;
  arabic_name?: string | null;
  arabic_text?: string | null;
  arabic?: string | null;
  bangla_text?: string | null;
  transliteration?: string | null;
  bangla_meaning?: string | null;
  meaning?: string | null;
  bangla_fojilot?: string | null;
  fazilat?: string | null;
  amal?: string | null;
  when_to_read?: string | null;
  occasion?: string | null;
  type?: string | null;
  type_name?: string | null;
  is_featured?: boolean;
  audio_url?: string | null;
  image_url?: string | null;
  first_media_url?: string | null;
  media?: DowaMediaItem[];
  source?: string | null;
  reference?: string | null;
  source_name?: string | null;
  source_url?: string | null;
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
    item: DowaRecord;
    views?: number;
    shareable_text: string;
  };
  slug: string;
}

export default function DowaShowClient({ initialData, slug }: Props) {
  const { item, views = 0, shareable_text } = initialData;
  const [playing, setPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (item.audio_url) {
      audioRef.current = new Audio(item.audio_url);
      audioRef.current.onended = () => setPlaying(false);
    }
    return () => {
      audioRef.current?.pause();
    };
  }, [item.audio_url]);

  const toggleAudio = () => {
    if (!audioRef.current) return;
    if (playing) {
      audioRef.current.pause();
      setPlaying(false);
    } else {
      void audioRef.current.play();
      setPlaying(true);
    }
  };

  const displayTitle = (item.bangla_name || item.title || slug).trim();
  const arabicContent = item.arabic_text || item.arabic || "";
  const transliterationContent = item.bangla_text || item.transliteration || "";
  const meaningContent = item.bangla_meaning || item.meaning || "";
  const fojilotContent = item.bangla_fojilot || item.fazilat || item.amal || "";
  const contextText = item.when_to_read || item.occasion || "";

  const media =
    Array.isArray(item.media) && item.media.length > 0
      ? item.media
          .map((m) => {
            const url = toAbsoluteImageUrl(m.url);
            return url ? { url, caption: m.caption || displayTitle } : null;
          })
          .filter((m): m is { url: string; caption: string } => m !== null)
      : (() => {
          const single = toAbsoluteImageUrl(
            item.image_url || item.first_media_url,
          );
          return single ? [{ url: single, caption: displayTitle }] : [];
        })();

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
          href="/islam/basic"
          className="hover:text-zinc-900 hover:underline dark:hover:text-zinc-100"
        >
          ইসলাম
        </Link>
        <span aria-hidden="true">/</span>
        <Link
          href="/islam/dowan"
          className="hover:text-zinc-900 hover:underline dark:hover:text-zinc-100"
        >
          দোয়া সংগ্রহ
        </Link>
        <span aria-hidden="true">/</span>
        <span
          aria-current="page"
          className="truncate font-medium text-zinc-900 dark:text-zinc-100"
        >
          {displayTitle}
        </span>
      </nav>

      {/* Editorial Header */}
      <header className="space-y-3 rounded-2xl border border-zinc-200/80 bg-zinc-400/5 p-5 text-center dark:border-zinc-800/80 sm:p-6">
        <div className="flex flex-wrap items-center justify-center gap-2">
          {item.is_featured && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-xs font-medium text-amber-700 dark:text-amber-400">
              <Star className="size-3.5" aria-hidden="true" />
              <span>বিশেষ আমল</span>
            </span>
          )}
          {item.type && (
            <span className="rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 text-xs font-medium text-[var(--accent-ink)]">
              {item.type_name || item.type}
            </span>
          )}
          <span className="inline-flex items-center gap-1.5 rounded-full bg-zinc-400/10 px-2.5 py-0.5 text-xs text-zinc-600 dark:text-zinc-400">
            <Eye className="size-3.5" aria-hidden="true" />
            <ViewCounter
              type="dowa"
              slug={item.slug || slug}
              initial={Number(item.views_count ?? views ?? 0)}
            />
          </span>
        </div>

        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 sm:text-3xl">
          {displayTitle}
        </h1>

        {item.arabic_name && (
          <p className="font-serif text-xl text-zinc-800 dark:text-zinc-200" dir="rtl">
            {item.arabic_name}
          </p>
        )}

        <p className="text-xs text-zinc-500 dark:text-zinc-400 sm:text-sm">
          আরবি · উচ্চারণ · অর্থ ও ফজিলত
        </p>

        <div className="flex justify-center">
          <ArticleDateMeta
            createdAt={item.published_at || item.created_at}
            updatedAt={item.updated_at}
            sourceUrl={item.source_url}
            sourceName={item.source_name}
          />
        </div>
      </header>

      {/* Optional context */}
      {contextText && (
        <section
          aria-label="পাঠের সময় ও প্রেক্ষাপট"
          className="rounded-2xl border border-zinc-200/80 border-l-2 border-l-[var(--accent-primary)] bg-zinc-400/5 p-4 text-sm leading-[1.75] text-zinc-700 dark:border-zinc-800/80 dark:border-l-[var(--accent-primary)] dark:text-zinc-300"
        >
          <p>{contextText}</p>
        </section>
      )}

      {/* Media Gallery */}
      {media.length > 0 && (
        <div className="overflow-hidden rounded-2xl">
          <MediaGallery media={media} />
        </div>
      )}

      {/* Audio Player */}
      {item.audio_url && (
        <div className="flex items-center gap-4 rounded-2xl border border-zinc-200/80 bg-zinc-400/5 p-4 dark:border-zinc-800/80">
          <button
            type="button"
            onClick={toggleAudio}
            className="rounded-full bg-zinc-400/20 p-3 transition hover:bg-zinc-400/30"
            aria-label={playing ? "অডিও পজ করুন" : "অডিও প্লে করুন"}
          >
            {playing ? (
              <Pause className="size-5" aria-hidden="true" />
            ) : (
              <Play className="size-5" aria-hidden="true" />
            )}
          </button>
          <div>
            <p className="text-sm font-semibold">দোয়াটির অডিও</p>
            <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
              {playing ? "প্লে হচ্ছে..." : "শুনতে বাটনে ক্লিক করুন"}
            </p>
          </div>
        </div>
      )}

      {/* Dedicated Arabic Reading Card */}
      {arabicContent && (
        <section
          aria-label="আরবি পাঠ"
          dir="rtl"
          className="rounded-2xl border border-zinc-200/80 bg-zinc-400/10 px-5 py-6 text-center font-serif text-2xl leading-[2] text-zinc-900 dark:border-zinc-800/80 dark:text-zinc-100"
        >
          {arabicContent}
        </section>
      )}

      {/* Transliteration / Meaning / Amal */}
      <section className="space-y-5">
        <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">
          বিস্তারিত বিবরণ
        </h2>

        {transliterationContent && (
          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
              উচ্চারণ
            </h3>
            <div className="rounded-2xl bg-zinc-400/10 px-4 py-5 text-center text-lg leading-[1.75]">
              {transliterationContent}
            </div>
          </div>
        )}

        {meaningContent && (
          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
              অনুবাদ ও অর্থ
            </h3>
            <div
              className="prose max-w-none rounded-2xl bg-zinc-400/10 px-4 py-5 text-base leading-[1.75] dark:prose-invert"
              dangerouslySetInnerHTML={{ __html: meaningContent }}
            />
          </div>
        )}

        {fojilotContent && (
          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
              ফজিলত ও আমল
            </h3>
            <div
              className="prose max-w-none rounded-2xl bg-zinc-400/10 px-4 py-5 text-base leading-[1.75] dark:prose-invert"
              dangerouslySetInnerHTML={{ __html: fojilotContent }}
            />
          </div>
        )}
      </section>

      {/* Interactive Actions */}
      <InteractiveActions
        itemId={item.id}
        initialLike={item.like_count ?? 0}
        initialDislike={item.dislike_count ?? 0}
        hasLike={item.has_like ?? false}
        hasDislike={item.has_dislike ?? false}
        shareableText={shareable_text}
        shareTitle={displayTitle}
      />

      {/* Item-level Source / Reference */}
      {(item.source || item.reference || item.source_name) && (
        <section
          aria-label="সূত্র ও তথ্যসূত্র"
          className="rounded-2xl border border-zinc-200/80 bg-zinc-400/5 p-4 text-xs text-zinc-600 dark:border-zinc-800/80 dark:text-zinc-400 sm:text-sm"
        >
          <span className="font-semibold text-zinc-900 dark:text-zinc-100">
            সূত্র:{" "}
          </span>
          {item.source_url ? (
            <a
              href={item.source_url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[var(--accent-ink)] underline"
            >
              {item.source || item.reference || item.source_name}
            </a>
          ) : (
            <span>{item.source || item.reference || item.source_name}</span>
          )}
        </section>
      )}

      {/* Back Link */}
      <Link
        href="/islam/dowan"
        className="inline-flex items-center gap-2 text-sm font-medium text-zinc-700 hover:text-[var(--accent-ink)] hover:underline dark:text-zinc-300"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        <span>দোয়া সংগ্রহ তালিকায় ফিরে যান</span>
      </Link>

      {item?.id ? (
        <CommentSection type={COMMENTABLE_TYPES.DOWA} id={item.id} />
      ) : null}
    </article>
  );
}
