"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";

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
    return (
      <div className="col-span-full py-12 text-center border-2 border-dashed border-zinc-200 dark:border-zinc-800 rounded-2xl">
        <h3 className="text-base font-medium text-zinc-500">
          কোনো তথ্য পাওয়া যায়নি
        </h3>
        <p className="text-sm text-zinc-400 mt-1">
          এখনো কোনো কন্টেন্ট প্রকাশ করা হয়নি।
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {items.map((item) => (
        <article
          key={getItemKey(item)}
          className="p-4 rounded-2xl border border-zinc-400/10 bg-zinc-400/10 transition-all space-y-3.5"
        >
          <div className="flex gap-4 items-start">
            {item.thumbnail && (
              <div className="relative size-12 rounded-full overflow-hidden shrink-0 bg-zinc-200 dark:bg-zinc-800">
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
              <div className="flex justify-between items-start gap-4">
                <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-teal-50 dark:bg-teal-500/10 text-teal-700 dark:text-teal-400">
                  {item.type_label}
                </span>
                <time className="text-xs text-zinc-500 font-medium shrink-0">
                  {new Date(item.created_at).toLocaleDateString()}
                </time>
              </div>

              <div className="space-y-1 mt-1">
                <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                  {item.title}
                </h3>
                <p className="line-clamp-2 text-sm text-zinc-600 dark:text-zinc-400">
                  {item.description || "কোনো সংক্ষিপ্ত বিবরণ দেওয়া নেই।"}
                </p>
              </div>
            </div>
          </div>

          <div className="pt-2 flex items-center justify-between border-t border-zinc-400/25">
            <Link
              href={item.url}
              className="text-sm font-medium text-teal-600 dark:text-teal-400 hover:underline inline-flex items-center gap-1"
            >
              বিস্তারিত দেখুন &rarr;
            </Link>
          </div>
        </article>
      ))}

      {loading && (
        <div className="space-y-4" aria-busy="true" aria-label="আরও কন্টেন্ট লোড হচ্ছে">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="p-4 rounded-2xl border border-zinc-400/10 bg-zinc-400/10 animate-pulse space-y-3"
            >
              <div className="flex justify-between gap-4">
                <div className="h-4 w-24 rounded bg-zinc-400/20" />
                <div className="h-3 w-20 rounded bg-zinc-400/20" />
              </div>
              <div className="h-5 w-3/4 rounded bg-zinc-400/20" />
              <div className="h-4 w-full rounded bg-zinc-400/15" />
            </div>
          ))}
        </div>
      )}

      {error && (
        <div className="py-4 text-center space-y-2">
          <p className="text-sm text-zinc-500 dark:text-zinc-400">{error}</p>
          <button
            type="button"
            onClick={() => void loadNextPage()}
            className="inline-flex items-center justify-center px-4 py-2 rounded-xl text-xs font-semibold bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 hover:opacity-90 transition"
          >
            আবার চেষ্টা করুন
          </button>
        </div>
      )}

      {!supportsObserver && hasMore && !loading && !error && (
        <div className="pt-2 text-center">
          <button
            type="button"
            onClick={() => void loadNextPage()}
            className="inline-flex items-center justify-center px-4 py-2 rounded-xl text-xs font-semibold border border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition"
          >
            আরও দেখুন
          </button>
        </div>
      )}

      {hasMore && <div ref={sentinelRef} className="h-1" aria-hidden="true" />}
    </div>
  );
}
