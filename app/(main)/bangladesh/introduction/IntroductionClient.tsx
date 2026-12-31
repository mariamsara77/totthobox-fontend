"use client";

import React, { useMemo, useState, useEffect } from "react";
import Link from "next/link";
import useSWR from "swr";
import {
  ArrowRight,
  ChevronDown,
  Map,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import CreatorList from "@/components/creators/CreatorList";
import SafeMediaBox from "@/components/SafeMediaBox";
import { toAbsoluteImageUrl } from "@/lib/seo/image-seo";
import {
  stripHtmlToText,
  truncateAtWordBoundary,
} from "@/lib/seo/metadata-helpers";

const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL || "https://admin.totthobox.com";
const fetcher = (url: string) => fetch(url).then((r) => r.json());
const INITIAL_VISIBLE = 12;
const LOAD_STEP = 12;

export type IntroItem = {
  id: number;
  title: string;
  slug: string;
  intro_category?: string;
  description?: string;
  image_url?: string | null;
  updated_at?: string | null;
};

export type IntroApiResponse = {
  data?: Record<string, IntroItem[]>;
  total?: number;
};

const BANGLA_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];

function toBanglaDigits(value: number): string {
  return String(value).replace(/\d/g, (d) => BANGLA_DIGITS[Number(d)] ?? d);
}

function makeExcerpt(html?: string | null, maxLen = 130): string | null {
  const plain = stripHtmlToText(html || "");
  if (!plain) return null;
  if (plain.length <= maxLen) return plain;
  return `${truncateAtWordBoundary(plain, maxLen)}…`;
}

export default function IntroductionClient({
  initialData,
}: {
  initialData: IntroApiResponse | null;
}) {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [visibleLimit, setVisibleLimit] = useState(INITIAL_VISIBLE);

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(search);
      setVisibleLimit(INITIAL_VISIBLE);
    }, 350);
    return () => clearTimeout(t);
  }, [search]);

  const { data, error, isLoading } = useSWR<IntroApiResponse>(
    `${API_BASE}/api/intro-bd?search=${encodeURIComponent(debouncedSearch)}`,
    fetcher,
    {
      fallbackData: initialData ?? undefined,
      revalidateOnFocus: false,
      revalidateOnMount: !initialData,
      keepPreviousData: true,
    },
  );

  const grouped: Record<string, IntroItem[]> = useMemo(
    () => data?.data || {},
    [data],
  );

  const allItems = useMemo<Array<IntroItem & { resolvedCategory: string }>>(() => {
    const seen = new Set<number>();
    const list: Array<IntroItem & { resolvedCategory: string }> = [];
    for (const [cat, items] of Object.entries(grouped)) {
      if (!Array.isArray(items)) continue;
      for (const item of items) {
        if (seen.has(item.id)) continue;
        seen.add(item.id);
        list.push({
          ...item,
          resolvedCategory: item.intro_category?.trim() || cat.trim(),
        });
      }
    }
    return list;
  }, [grouped]);

  const total = allItems.length;
  const hasSearch = debouncedSearch.trim().length > 0;
  const shownItems = allItems.slice(0, visibleLimit);
  const remainingItems = allItems.slice(visibleLimit);
  const hasMore = remainingItems.length > 0;

  // Featured spotlight only when browsing default unfiltered list
  const spotlightItem = !hasSearch && shownItems.length > 0 ? shownItems[0] : null;
  const spotlightImg = spotlightItem
    ? toAbsoluteImageUrl(spotlightItem.image_url)
    : null;
  const gridItems = spotlightItem ? shownItems.slice(1) : shownItems;

  return (
    <div className="w-full min-w-0 space-y-7 overflow-x-clip">
      {/* Header */}
      <header className="flex items-start justify-between gap-4 rounded-2xl border border-zinc-200/80 bg-zinc-400/5 p-5 dark:border-zinc-800/80 sm:p-6">
        <div className="min-w-0 space-y-2">
          <p className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs font-medium text-[var(--accent-ink)]">
            <Map className="size-3.5" aria-hidden="true" />
            <span>বাংলাদেশ পরিচিতি ডিরেক্টরি</span>
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 sm:text-3xl">
            বাংলাদেশের পরিচিতি
          </h1>
          <p className="max-w-3xl text-sm leading-[1.75] text-zinc-600 dark:text-zinc-400 sm:text-base">
            বাংলাদেশের ৮টি বিভাগ, ৬৪টি জেলা, ভৌগোলিক অবস্থান, জাতীয় প্রতীক,
            সংস্কৃতি ও গুরুত্বপূর্ণ প্রশাসনিক তথ্যের প্রামাণ্য বাংলা সংকলন।
          </p>
        </div>

        {/* Preserve existing তথ্য প্রদানকারীগণ layout intact */}
        <CreatorList type="intro-bd" />
      </header>

      {/* Search */}
      <div className="flex items-center gap-2" role="search" aria-label="বাংলাদেশ পরিচিতি খুঁজুন">
        <div className="relative flex-1 min-w-0">
          <label htmlFor="intro-search" className="sr-only">
            বিভাগ, জেলা বা শিরোনাম দিয়ে খুঁজুন
          </label>
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-zinc-500 dark:text-zinc-400"
            aria-hidden="true"
          />
          <input
            id="intro-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="বিভাগ, জেলা বা শিরোনাম দিয়ে খুঁজুন..."
            autoComplete="off"
            className="h-11 w-full rounded-xl bg-zinc-400/10 pl-10 pr-10 text-sm text-zinc-900 placeholder:text-zinc-500 transition-colors hover:bg-zinc-400/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] dark:text-zinc-100 dark:placeholder:text-zinc-400"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              aria-label="সার্চ মুছুন"
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-zinc-500 transition-colors hover:bg-zinc-400/20 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Status Row */}
      {!isLoading && total > 0 && (
        <p aria-live="polite" className="text-xs text-zinc-500 dark:text-zinc-400">
          {hasSearch
            ? `“${debouncedSearch}” এর জন্য ${toBanglaDigits(total)}টি ফলাফল পাওয়া গেছে`
            : `মোট ${toBanglaDigits(total)}টি নিবন্ধের মধ্যে ${toBanglaDigits(shownItems.length)}টি দেখানো হচ্ছে`}
        </p>
      )}

      {/* Results */}
      <section aria-label="বাংলাদেশ পরিচিতি তালিকা" className="space-y-6">
        {isLoading && total === 0 ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="space-y-2.5 rounded-xl border border-zinc-200/80 bg-zinc-400/5 p-4 dark:border-zinc-800/80"
              >
                <div className="h-4 w-20 animate-pulse rounded-full bg-zinc-400/15" />
                <div className="h-5 w-3/4 animate-pulse rounded bg-zinc-400/15" />
                <div className="h-3 w-full animate-pulse rounded bg-zinc-400/15" />
                <div className="h-3 w-5/6 animate-pulse rounded bg-zinc-400/15" />
              </div>
            ))}
          </div>
        ) : error && total === 0 ? (
          <div className="rounded-2xl border border-zinc-200/80 bg-zinc-400/5 px-4 py-14 text-center dark:border-zinc-800/80">
            <p className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
              ডেটা লোড করতে সমস্যা হয়েছে
            </p>
            <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
              দয়া করে কিছুক্ষণ পর আবার চেষ্টা করুন।
            </p>
          </div>
        ) : total === 0 ? (
          <div className="rounded-2xl border border-zinc-200/80 bg-zinc-400/5 px-4 py-14 text-center dark:border-zinc-800/80">
            <Map className="mx-auto mb-3 size-10 text-zinc-400" aria-hidden="true" />
            <p className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
              কোনো তথ্য পাওয়া যায়নি
            </p>
            <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
              অন্য কীওয়ার্ড দিয়ে খুঁজুন অথবা সার্চ মুছে ফেলুন।
            </p>
          </div>
        ) : (
          <>
            {/* Featured Spotlight (role-based layout) */}
            {spotlightItem && (
              <Link
                href={`/bangladesh/introduction/${encodeURIComponent(spotlightItem.slug)}`}
                className={
                  spotlightImg
                    ? "group grid overflow-hidden rounded-2xl border border-zinc-200/80 bg-zinc-400/5 transition-colors hover:border-zinc-400/50 dark:border-zinc-800/80 sm:grid-cols-12"
                    : "group flex flex-col justify-between gap-3 rounded-r-2xl rounded-l-sm border border-zinc-200/80 border-l-2 border-l-[var(--accent-primary)] bg-zinc-400/5 p-5 transition-colors hover:border-zinc-400/50 dark:border-zinc-800/80 dark:border-l-[var(--accent-primary)] sm:p-6"
                }
              >
                {spotlightImg && (
                  <SafeMediaBox
                    src={spotlightImg}
                    alt={spotlightItem.title}
                    priority
                    sizes="(max-width: 640px) 100vw, 50vw"
                    className="relative aspect-[16/10] w-full overflow-hidden bg-zinc-400/10 sm:col-span-5 sm:aspect-auto sm:min-h-56"
                    imageClassName="object-cover transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transition-none"
                  />
                )}
                <div
                  className={
                    spotlightImg
                      ? "flex flex-col justify-between gap-3 p-5 sm:col-span-7 sm:p-6"
                      : "flex flex-col justify-between gap-3"
                  }
                >
                  <div className="space-y-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 text-xs font-medium text-[var(--accent-ink)]">
                      <Sparkles className="size-3.5" aria-hidden="true" />
                      <span>{spotlightItem.resolvedCategory || "প্রধান নিবন্ধ"}</span>
                    </span>
                    <h2 className="text-lg font-bold leading-snug text-zinc-900 transition-colors group-hover:text-[var(--accent-ink)] dark:text-zinc-100 sm:text-xl">
                      {spotlightItem.title}
                    </h2>
                    {makeExcerpt(spotlightItem.description, spotlightImg ? 170 : 240) && (
                      <p className="line-clamp-3 text-sm leading-[1.75] text-zinc-600 dark:text-zinc-400">
                        {makeExcerpt(
                          spotlightItem.description,
                          spotlightImg ? 170 : 240,
                        )}
                      </p>
                    )}
                  </div>
                  <span className="inline-flex items-center gap-1 text-sm font-semibold text-[var(--accent-ink)]">
                    <span>বিস্তারিত পড়ুন</span>
                    <ArrowRight
                      className="size-4 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </span>
                </div>
              </Link>
            )}

            {/* Main Grid — adaptive image-present vs image-less editorial cards */}
            {gridItems.length > 0 && (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {gridItems.map((item) => {
                  const img = toAbsoluteImageUrl(item.image_url);
                  const excerpt = makeExcerpt(item.description, img ? 115 : 140);
                  const href = `/bangladesh/introduction/${encodeURIComponent(item.slug)}`;

                  if (!img) {
                    return (
                      <Link
                        key={item.id}
                        href={href}
                        className="group flex h-full flex-col justify-between gap-3 rounded-r-xl rounded-l-sm border border-zinc-200/80 border-l-2 border-l-[var(--accent-primary)] bg-zinc-400/5 p-4 transition-colors hover:border-zinc-400/40 hover:bg-zinc-400/10 dark:border-zinc-800/80 dark:border-l-[var(--accent-primary)]"
                      >
                        <div className="space-y-2">
                          {item.resolvedCategory && (
                            <span className="inline-block rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 text-xs font-medium text-[var(--accent-ink)]">
                              {item.resolvedCategory}
                            </span>
                          )}
                          <h2 className="line-clamp-2 text-base font-bold leading-snug text-zinc-900 transition-colors group-hover:text-[var(--accent-ink)] dark:text-zinc-100">
                            {item.title}
                          </h2>
                          {excerpt && (
                            <p className="line-clamp-3 text-xs leading-[1.75] text-zinc-600 dark:text-zinc-400 sm:text-sm">
                              {excerpt}
                            </p>
                          )}
                        </div>
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-zinc-600 transition-colors group-hover:text-[var(--accent-ink)] dark:text-zinc-400">
                          <span>আরও পড়ুন</span>
                          <ArrowRight className="size-3.5" aria-hidden="true" />
                        </span>
                      </Link>
                    );
                  }

                  return (
                    <Link
                      key={item.id}
                      href={href}
                      className="group flex h-full flex-col overflow-hidden rounded-xl border border-zinc-200/80 bg-zinc-400/5 transition-colors hover:border-zinc-400/40 hover:bg-zinc-400/10 dark:border-zinc-800/80"
                    >
                      <SafeMediaBox
                        src={img}
                        alt={item.title}
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="relative aspect-[16/10] w-full overflow-hidden bg-zinc-400/10"
                        imageClassName="object-cover transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transition-none"
                      />
                      <div className="flex flex-1 flex-col gap-2 p-4">
                        {item.resolvedCategory && (
                          <span className="w-fit rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 text-xs font-medium text-[var(--accent-ink)]">
                            {item.resolvedCategory}
                          </span>
                        )}
                        <h2 className="line-clamp-2 text-base font-bold leading-snug text-zinc-900 transition-colors group-hover:text-[var(--accent-ink)] dark:text-zinc-100">
                          {item.title}
                        </h2>
                        {excerpt && (
                          <p className="line-clamp-2 text-xs leading-[1.75] text-zinc-600 dark:text-zinc-400 sm:text-sm">
                            {excerpt}
                          </p>
                        )}
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}

            {/* Clean Load More button (no dirty ?page=2 URLs) */}
            {hasMore && (
              <div className="flex flex-col items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setVisibleLimit((prev) => prev + LOAD_STEP)}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-zinc-300 bg-zinc-400/10 px-6 py-2.5 text-sm font-semibold text-zinc-900 transition-colors hover:border-zinc-400 hover:bg-zinc-400/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] dark:border-zinc-700 dark:text-zinc-100"
                >
                  <span>আরও দেখুন</span>
                  <span className="text-xs font-normal text-zinc-500 dark:text-zinc-400">
                    (+{toBanglaDigits(Math.min(LOAD_STEP, remainingItems.length))})
                  </span>
                  <ChevronDown className="size-4" aria-hidden="true" />
                </button>
              </div>
            )}

            {/* SSR crawlable index for items beyond initial visible batch */}
            {!hasSearch && remainingItems.length > 0 && (
              <nav
                aria-label="বাংলাদেশ পরিচিতি অন্যান্য নিবন্ধ"
                className="rounded-2xl border border-zinc-200/80 bg-zinc-400/5 p-4 dark:border-zinc-800/80"
              >
                <p className="mb-2 text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                  অন্যান্য পরিচিতি নিবন্ধ:
                </p>
                <ul className="flex flex-wrap gap-2">
                  {remainingItems.map((item) => (
                    <li key={item.id}>
                      <Link
                        href={`/bangladesh/introduction/${encodeURIComponent(item.slug)}`}
                        className="inline-block rounded-md border border-zinc-200/80 px-2.5 py-1 text-xs text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-[var(--accent-ink)] dark:border-zinc-700/80 dark:text-zinc-300 dark:hover:bg-zinc-800"
                      >
                        {item.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            )}
          </>
        )}
      </section>
    </div>
  );
}
