"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Loader2, RotateCcw } from "lucide-react";
import ContentCard, { CONTENT_CARD_GRID_CLASS } from "@/components/ContentCard";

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
      <div className={CONTENT_CARD_GRID_CLASS}>
        {items.map((item, idx) => {
          const description = item.description?.trim() || "";
          const formattedDate = formatContentDate(item.created_at);

          return (
            <ContentCard
              key={getItemKey(item)}
              href={item.url}
              title={item.title}
              category={item.type_label || undefined}
              excerpt={description || undefined}
              imageUrl={item.thumbnail}
              section={item.type_label || "Totthobox"}
              date={formattedDate}
              headingLevel="h3"
              priority={idx < 3}
            />
          );
        })}
      </div>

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
