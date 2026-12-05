"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  Layers,
  Newspaper,
  PenSquare,
  RefreshCw,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { useDebouncedCallback } from "use-debounce";
import PostCard from "@/components/community/PostCard";
import { fetchCommunityPosts } from "@/lib/community";
import type {
  CommunityPaginationMeta,
  CommunityPost,
  CommunitySort,
  CommunityTypeFilter,
} from "@/types/community";

interface CommunityHubClientProps {
  activeType?: CommunityTypeFilter;
  initialPosts: CommunityPost[];
  initialMeta: CommunityPaginationMeta;
  initialError?: boolean;
}

const TYPE_TABS: Array<{
  value: CommunityTypeFilter;
  label: string;
  icon: typeof Layers;
}> = [
  { value: "all", label: "সব পোস্ট", icon: Layers },
  { value: "question", label: "প্রশ্নোত্তর", icon: HelpCircle },
  { value: "article", label: "আর্টিকেল", icon: BookOpen },
];

const SORT_OPTIONS: Array<{ value: CommunitySort; label: string }> = [
  { value: "latest", label: "সর্বশেষ" },
  { value: "top", label: "জনপ্রিয়" },
  { value: "unsolved", label: "অমীমাংসিত" },
];

function parseTypeParam(raw: string | null): CommunityTypeFilter {
  return raw === "question" || raw === "article" ? raw : "all";
}

function parseSortParam(raw: string | null): CommunitySort {
  return raw === "top" || raw === "unsolved" ? raw : "latest";
}

function parsePageParam(raw: string | null): number {
  const num = Number(raw || 1);
  return Number.isFinite(num) && num >= 1 ? Math.floor(num) : 1;
}

function getCategoryPath(type: CommunityTypeFilter): string {
  if (type === "question") return "/community/question";
  if (type === "article") return "/community/article";
  return "/community";
}

export default function CommunityHubClient({
  activeType,
  initialPosts,
  initialMeta,
  initialError = false,
}: CommunityHubClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const type = activeType ?? parseTypeParam(searchParams.get("type"));
  const sort = parseSortParam(searchParams.get("sort"));
  const tag = (searchParams.get("tag") || "").trim();
  const searchQuery = (searchParams.get("search") || "").trim();
  const page = parsePageParam(searchParams.get("page"));
  const urlQueryKey = `${type}|${sort}|${tag}|${searchQuery}|${page}`;

  const [searchInput, setSearchInput] = useState(searchQuery);
  const [posts, setPosts] = useState(initialPosts);
  const [meta, setMeta] = useState(initialMeta);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(
    initialError
      ? "পোস্টগুলো লোড করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।"
      : null,
  );

  const lastLoadedKeyRef = useRef(urlQueryKey);
  const prevSearchQueryRef = useRef(searchQuery);
  const requestIdRef = useRef(0);

  useEffect(() => {
    if (prevSearchQueryRef.current !== searchQuery) {
      prevSearchQueryRef.current = searchQuery;
      setSearchInput(searchQuery);
    }
  }, [searchQuery]);

  const loadPosts = useCallback(
    async (params: {
      type: CommunityTypeFilter;
      sort: CommunitySort;
      tag: string;
      search: string;
      page: number;
    }) => {
      const requestId = ++requestIdRef.current;
      setLoading(true);
      setError(null);
      try {
        const result = await fetchCommunityPosts({
          type: params.type,
          sort: params.sort,
          tag: params.tag || undefined,
          search: params.search || undefined,
          page: params.page,
          per_page: 12,
        });
        if (requestId !== requestIdRef.current) return;
        setPosts(result.posts);
        setMeta(result.meta);
      } catch (loadError) {
        if (requestId !== requestIdRef.current) return;
        setError(
          loadError instanceof Error
            ? loadError.message
            : "কমিউনিটি পোস্ট লোড করতে সমস্যা হয়েছে।",
        );
      } finally {
        if (requestId === requestIdRef.current) {
          setLoading(false);
        }
      }
    },
    [],
  );

  useEffect(() => {
    if (lastLoadedKeyRef.current === urlQueryKey) return;
    lastLoadedKeyRef.current = urlQueryKey;
    void loadPosts({ type, sort, tag, search: searchQuery, page });
  }, [urlQueryKey, type, sort, tag, searchQuery, page, loadPosts]);

  const navigateWithFilters = useCallback(
    (overrides: {
      type?: CommunityTypeFilter;
      sort?: CommunitySort;
      tag?: string;
      search?: string;
      page?: number;
    }) => {
      const nextType = overrides.type ?? type;
      const nextSort = overrides.sort ?? sort;
      const nextTag = overrides.tag !== undefined ? overrides.tag : tag;
      const nextSearch =
        overrides.search !== undefined ? overrides.search : searchQuery;
      const nextPage = overrides.page ?? page;

      const params = new URLSearchParams();
      if (nextSort !== "latest") params.set("sort", nextSort);
      if (nextTag) params.set("tag", nextTag);
      if (nextSearch) params.set("search", nextSearch);
      if (nextPage > 1) params.set("page", String(nextPage));

      const basePath = getCategoryPath(nextType);
      const query = params.toString();
      const targetUrl = `${basePath}${query ? `?${query}` : ""}`;
      if (nextType !== type) {
        router.push(targetUrl, { scroll: false });
      } else {
        router.replace(targetUrl, { scroll: false });
      }
    },
    [type, sort, tag, searchQuery, page, router],
  );

  const changeType = (nextType: CommunityTypeFilter) => {
    navigateWithFilters({ type: nextType, page: 1 });
  };

  const changeSort = (nextSort: CommunitySort) => {
    navigateWithFilters({ sort: nextSort, page: 1 });
  };

  const debouncedSearch = useDebouncedCallback((value: string) => {
    navigateWithFilters({ search: value.trim(), page: 1 });
  }, 350);

  const hasActiveFilters =
    type !== "all" || sort !== "latest" || Boolean(tag) || Boolean(searchQuery);

  const resetFilters = () => {
    debouncedSearch.cancel();
    setSearchInput("");
    router.push("/community", { scroll: false });
  };

  return (
    <div className="mx-auto max-w-2xl overflow-x-hidden px-3 py-6 sm:px-4 sm:py-8">
      <section className="flex flex-col justify-between gap-4 rounded-2xl sm:flex-row sm:items-center">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent-ink)]">
            <Newspaper className="size-5" strokeWidth={2} aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold tracking-tight text-zinc-900 sm:text-2xl dark:text-zinc-50">
                ব্লগ ও কমিউনিটি
              </h1>
              <span className="inline-flex items-center gap-1 rounded-full bg-[var(--accent-soft)] px-2 py-0.5 text-2xs font-semibold text-[var(--accent-ink)]">
                <Sparkles className="size-3" aria-hidden="true" />
                লাইভ
              </span>
            </div>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              প্রশ্ন করুন, আর্টিকেল পড়ুন ও অভিজ্ঞতা শেয়ার করুন
            </p>
          </div>
        </div>
        <Link
          href="/community/create?type=question"
          className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-sm font-semibold text-[var(--accent-foreground)] shadow-xs transition-colors hover:bg-[var(--accent-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
        >
          <PenSquare className="size-4" aria-hidden="true" />
          লিখুন
        </Link>
      </section>

      <div className="mt-5 space-y-4">
        <div
          role="tablist"
          aria-label="পোস্টের ধরন"
          className="no-scrollbar flex gap-1.5 overflow-x-auto rounded-xl bg-zinc-400/10 p-1"
        >
          {TYPE_TABS.map(({ value, label, icon: Icon }) => (
            <button
              key={value}
              type="button"
              role="tab"
              aria-selected={type === value}
              onClick={() => changeType(value)}
              className={`inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] ${
                type === value
                  ? "bg-zinc-400/15 text-zinc-900 dark:text-zinc-100"
                  : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
              }`}
            >
              <Icon className="size-4" aria-hidden="true" />
              {label}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative min-w-0 flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-zinc-500 dark:text-zinc-400"
              strokeWidth={2}
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchInput}
              onChange={(event) => {
                setSearchInput(event.target.value);
                debouncedSearch(event.target.value);
              }}
              placeholder={
                type === "article"
                  ? "ব্লগ আর্টিকেল বা বিষয় দিয়ে খুঁজুন..."
                  : "শিরোনাম বা বিষয় দিয়ে খুঁজুন..."
              }
              aria-label={
                type === "article"
                  ? "ব্লগ আর্টিকেল খুঁজুন"
                  : "কমিউনিটি পোস্ট খুঁজুন"
              }
              className="min-h-11 w-full rounded-xl border border-[var(--surface-border)] bg-zinc-400/15 pr-10 pl-10 text-sm text-zinc-900 placeholder:text-zinc-500 transition-colors focus:bg-zinc-400/20 focus:outline-none focus:ring-0 dark:text-zinc-100 dark:placeholder:text-zinc-400"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => {
                  debouncedSearch.cancel();
                  setSearchInput("");
                  navigateWithFilters({ search: "", page: 1 });
                }}
                aria-label="অনুসন্ধান মুছুন"
                className="absolute top-1/2 right-2 flex size-8 -translate-y-1/2 items-center justify-center rounded-lg text-zinc-500 transition-colors hover:bg-zinc-400/15 hover:text-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] dark:text-zinc-400 dark:hover:text-zinc-100"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            )}
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-1.5">
            <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              সাজান:
            </span>
            {SORT_OPTIONS.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => changeSort(option.value)}
                aria-pressed={sort === option.value}
                className={`min-h-9 rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] ${
                  sort === option.value
                    ? "bg-[var(--accent-soft)] text-[var(--accent-ink)]"
                    : "border border-[var(--surface-border)] bg-zinc-400/10 text-zinc-600 hover:bg-zinc-400/15 dark:text-zinc-300"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={resetFilters}
            className="text-xs font-medium text-zinc-500 underline underline-offset-4 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
          >
            সব ফিল্টার মুছুন
          </button>
        )}

        {loading ? (
          <div className="space-y-4" aria-busy="true" aria-label="লোড হচ্ছে">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="animate-pulse space-y-3 rounded-2xl border border-[var(--surface-border)] bg-zinc-400/10 p-5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="h-5 w-20 rounded-full bg-zinc-400/15" />
                    <div className="h-5 w-16 rounded-full bg-zinc-400/10" />
                  </div>
                  <div className="h-4 w-20 rounded-md bg-zinc-400/10" />
                </div>
                <div className="space-y-2">
                  <div className="h-5 w-4/5 rounded-md bg-zinc-400/15" />
                  <div className="h-4 w-full rounded-md bg-zinc-400/10" />
                  <div className="h-4 w-2/3 rounded-md bg-zinc-400/10" />
                </div>
                <div className="flex items-center justify-between pt-2">
                  <div className="flex items-center gap-2">
                    <div className="size-6 rounded-full bg-zinc-400/15" />
                    <div className="h-3 w-28 rounded-full bg-zinc-400/15" />
                  </div>
                  <div className="h-3 w-20 rounded-full bg-zinc-400/10" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-[var(--surface-border)] bg-zinc-400/10 px-6 py-12 text-center">
            <AlertCircle
              className="size-10 text-[var(--status-danger)]"
              aria-hidden="true"
            />
            <p className="text-base font-medium text-zinc-900 dark:text-zinc-100">
              {error}
            </p>
            <button
              type="button"
              onClick={() =>
                void loadPosts({ type, sort, tag, search: searchQuery, page })
              }
              className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-[var(--surface-border)] bg-zinc-400/15 px-4 py-2 text-sm font-medium text-zinc-800 hover:bg-zinc-400/20 dark:text-zinc-200"
            >
              <RefreshCw className="size-4" aria-hidden="true" />
              আবার চেষ্টা করুন
            </button>
          </div>
        ) : posts.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-4 py-14 text-center">
            <HelpCircle
              className="size-8 text-[var(--accent-ink)]"
              aria-hidden="true"
            />
            <div>
              <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
                কোনো পোস্ট পাওয়া যায়নি
              </h2>
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                অন্যভাবে খুঁজুন অথবা প্রথম পোস্টটি লিখুন।
              </p>
            </div>
            <Link
              href="/community/create"
              className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-sm font-semibold text-[var(--accent-foreground)] hover:bg-[var(--accent-hover)]"
            >
              <PenSquare className="size-4" aria-hidden="true" />
              পোস্ট লিখুন
            </Link>
          </div>
        ) : (
          <>
            <div className="space-y-4">
              {posts.map((post) => (
                <PostCard key={post.id || post.slug} post={post} />
              ))}
            </div>
            {meta.last_page > 1 && (
              <nav
                aria-label="পৃষ্ঠা নেভিগেশন"
                className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--surface-border)] pt-5"
              >
                <p className="text-sm text-zinc-600 dark:text-zinc-400">
                  পৃষ্ঠা {meta.current_page} / {meta.last_page}
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={meta.current_page <= 1}
                    onClick={() =>
                      navigateWithFilters({
                        page: Math.max(1, meta.current_page - 1),
                      })
                    }
                    className="inline-flex min-h-10 items-center gap-1 rounded-xl border border-[var(--surface-border)] bg-zinc-400/10 px-3.5 text-sm font-medium text-zinc-700 hover:bg-zinc-400/15 disabled:pointer-events-none disabled:opacity-50 dark:text-zinc-300"
                  >
                    <ChevronLeft className="size-4" aria-hidden="true" />
                    আগেরটি
                  </button>
                  <button
                    type="button"
                    disabled={meta.current_page >= meta.last_page}
                    onClick={() =>
                      navigateWithFilters({
                        page: Math.min(meta.last_page, meta.current_page + 1),
                      })
                    }
                    className="inline-flex min-h-10 items-center gap-1 rounded-xl border border-[var(--surface-border)] bg-zinc-400/10 px-3.5 text-sm font-medium text-zinc-700 hover:bg-zinc-400/15 disabled:pointer-events-none disabled:opacity-50 dark:text-zinc-300"
                  >
                    পরবর্তী
                    <ChevronRight className="size-4" aria-hidden="true" />
                  </button>
                </div>
              </nav>
            )}
          </>
        )}
      </div>
    </div>
  );
}
