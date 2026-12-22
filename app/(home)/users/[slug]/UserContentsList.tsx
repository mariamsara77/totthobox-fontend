"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Loader2, RotateCcw } from "lucide-react";

export interface UserContentItem {
  type_label: string;
  icon: string;
  title: string;
  description: string;
  created_at: string;
  url: string;
  thumbnail: string | null;
}

export interface UserContentPagination {
  current_page: number;
  per_page: number;
  total: number;
  has_more: boolean;
}

interface UserContentsListProps {
  slug: string;
  initialContents: UserContentItem[];
  initialPagination: UserContentPagination;
}

const API_BASE = (
  process.env.NEXT_PUBLIC_API_BASE_URL || "https://admin.totthobox.com"
).replace(/\/+$/, "");

const PER_PAGE = 24;

function getItemKey(item: UserContentItem): string {
  return item.url?.trim() || `${item.title}::${item.created_at}`;
}

function dedupeItems(items: UserContentItem[]): UserContentItem[] {
  const seen = new Set<string>();
  const result: UserContentItem[] = [];
  for (const item of items) {
    const key = getItemKey(item);
    if (!seen.has(key)) {
      seen.add(key);
      result.push(item);
    }
  }
  return result;
}

function formatContentDate(raw?: string | null): string | null {
  if (!raw) return null;
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toLocaleDateString("bn-BD", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function UserContentsList({
  slug,
  initialContents,
  initialPagination,
}: UserContentsListProps) {
  const [items, setItems] = useState<UserContentItem[]>(() =>
    dedupeItems(initialContents),
  );
  const [page, setPage] = useState<number>(
    initialPagination?.current_page ?? 1,
  );
  const [hasMore, setHasMore] = useState<boolean>(
    Boolean(initialPagination?.has_more),
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [supportsObserver] = useState<boolean>(
    () => typeof window === "undefined" || "IntersectionObserver" in window,
  );

  const loadingRef = useRef(false);
  const sentinelRef = useRef<HTMLDivElement>(null);

  const loadNextPage = useCallback(async () => {
    if (loadingRef.current || !hasMore) return;

    const nextPage = page + 1;
    loadingRef.current = true;
    setLoading(true);
    setError(null);

    try {
      const res = await fetch(
        `${API_BASE}/api/users/${encodeURIComponent(slug)}/profile?page=${nextPage}&per_page=${PER_PAGE}`,
        { headers: { Accept: "application/json" } },
      );

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      const json = (await res.json()) as {
        success?: boolean;
        data?: {
          contents?: UserContentItem[];
          pagination?: UserContentPagination;
        };
      };

      if (!json?.success || !json?.data) {
        throw new Error("Invalid response");
      }

      const incoming = Array.isArray(json.data.contents)
        ? json.data.contents
        : [];
      const nextPagination = json.data.pagination;

      setItems((prev) => dedupeItems([...prev, ...incoming]));
      setPage(nextPagination?.current_page ?? nextPage);
      setHasMore(Boolean(nextPagination?.has_more));
    } catch {
      setError("আরও কন্টেন্ট লোড করা যায়নি।");
    } finally {
      loadingRef.current = false;
      setLoading(false);
    }
  }, [hasMore, page, slug]);

  useEffect(() => {
    if (!supportsObserver || !hasMore || loading || error) return;
    const el = sentinelRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          void loadNextPage();
        }
      },
      { rootMargin: "300px 0px" },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [supportsObserver, hasMore, loading, error, loadNextPage]);

  if (items.length === 0) {
    return null;
  }

  return (
    <div className="space-y-4">
      {items.map((item) => {
        const description = item.description?.trim() || "";
        const formattedDate = formatContentDate(item.created_at);

        return (
          <article
            key={getItemKey(item)}
            className="p-4 sm:p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 hover:border-zinc-300 dark:hover:border-zinc-700 transition space-y-3"
          >
            <div className="flex gap-3.5 sm:gap-4 items-start">
              {item.thumbnail && (
                <div className="relative size-12 rounded-xl overflow-hidden shrink-0 bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700">
                  <Image
                    src={item.thumbnail}
                    alt={item.title}
                    fill
                    sizes="48px"
                    className="object-cover"
                  />
                </div>
              )}

              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-center gap-3">
                  {item.type_label && (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-teal-50 dark:bg-teal-500/10 text-teal-700 dark:text-teal-400 border border-teal-500/20">
                      {item.type_label}
                    </span>
                  )}
                  {formattedDate && (
                    <time
                      dateTime={item.created_at}
                      className="text-xs text-zinc-500 dark:text-zinc-400 font-medium shrink-0"
                    >
                      {formattedDate}
                    </time>
                  )}
                </div>

                <div className="space-y-1.5 mt-2">
                  <h3 className="text-base sm:text-lg font-semibold text-zinc-900 dark:text-zinc-100 line-clamp-2">
                    <Link
                      href={item.url}
                      className="hover:text-teal-600 dark:hover:text-teal-400 transition focus-visible:outline-none focus-visible:underline"
                    >
                      {item.title}
                    </Link>
                  </h3>
                  {description && (
                    <p className="line-clamp-2 text-sm text-zinc-600 dark:text-zinc-400">
                      {description}
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="pt-2.5 flex items-center justify-end border-t border-zinc-200/70 dark:border-zinc-800">
              <Link
                href={item.url}
                aria-label={`${item.title} বিস্তারিত দেখুন`}
                className="text-xs sm:text-sm font-medium text-teal-600 dark:text-teal-400 hover:underline inline-flex items-center gap-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 rounded-md px-1 py-0.5"
              >
                <span>বিস্তারিত দেখুন</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </div>
          </article>
        );
      })}

      {loading && (
        <div
          className="space-y-3"
          aria-busy="true"
          aria-label="আরও কন্টেন্ট লোড হচ্ছে"
        >
          {[1, 2].map((i) => (
            <div
              key={i}
              className="p-4 sm:p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900/40 animate-pulse space-y-3 min-h-28"
            >
              <div className="flex justify-between gap-4">
                <div className="h-4 w-24 rounded bg-zinc-200 dark:bg-zinc-800" />
                <div className="h-3 w-20 rounded bg-zinc-200 dark:bg-zinc-800" />
              </div>
              <div className="h-5 w-3/4 rounded bg-zinc-200 dark:bg-zinc-800" />
              <div className="h-4 w-full rounded bg-zinc-200/70 dark:bg-zinc-800/70" />
            </div>
          ))}
          <div className="flex justify-center py-1 text-xs text-zinc-500">
            <span className="inline-flex items-center gap-1.5">
              <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
              আরও কন্টেন্ট লোড হচ্ছে...
            </span>
          </div>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="py-4 px-4 rounded-2xl border border-rose-500/30 bg-rose-500/5 text-center space-y-2"
        >
          <p className="text-sm text-zinc-700 dark:text-zinc-300">{error}</p>
          <button
            type="button"
            onClick={() => void loadNextPage()}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 hover:opacity-90 transition"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            আবার চেষ্টা করুন
          </button>
        </div>
      )}

      {!supportsObserver && hasMore && !loading && !error && (
        <div className="pt-2 text-center">
          <button
            type="button"
            onClick={() => void loadNextPage()}
            className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition"
          >
            আরও দেখুন
          </button>
        </div>
      )}

      {hasMore && <div ref={sentinelRef} className="h-1" aria-hidden="true" />}
    </div>
  );
}
