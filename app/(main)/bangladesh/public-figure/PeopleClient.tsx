"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowDownAZ,
  ArrowUpZA,
  ChevronDown,
  Loader2,
  Search,
  Users,
  X,
} from "lucide-react";
import PersonProfileCard, {
  PROFILE_GRID_CLASS,
  type PersonProfileItem,
} from "@/components/PersonProfileCard";
import { publicFigureCategoryContexts } from "@/lib/content/sections/bangladesh-public-figure";

type SortMode = "default" | "az" | "za";

const PAGE_SIZE = 12;

interface CategoryOption {
  id: number;
  name: string;
  count: number;
}

interface PeopleClientProps {
  initialProfiles: PersonProfileItem[];
  loadError?: boolean;
}

const BANGLA_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];

function toBanglaDigits(value: number): string {
  return String(value).replace(/\d/g, (d) => BANGLA_DIGITS[Number(d)] ?? d);
}

function getCategoryDescription(categoryName: string): string | null {
  const normalized = categoryName.trim().toLowerCase();
  const match = publicFigureCategoryContexts.find((ctx) =>
    ctx.matchKeywords.some((kw) => normalized.includes(kw.toLowerCase())),
  );
  return match?.description ?? null;
}

export default function PeopleClient({
  initialProfiles,
  loadError = false,
}: PeopleClientProps) {
  const [search, setSearch] = useState("");
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(
    null,
  );
  const [sortMode, setSortMode] = useState<SortMode>("default");
  const [loadedPages, setLoadedPages] = useState(1);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  // Normalize & deduplicate by id so cards never repeat
  const profiles = useMemo<PersonProfileItem[]>(() => {
    const seen = new Set<number>();
    const normalized: PersonProfileItem[] = [];
    for (const person of initialProfiles) {
      if (seen.has(person.id)) continue;
      seen.add(person.id);
      normalized.push({
        ...person,
        name: person.name.trim(),
        current_role: person.current_role?.trim() || null,
        summary: person.summary?.trim() || null,
        categories: person.categories
          ?.map((cat) => ({
            ...cat,
            name: cat.name.trim(),
          }))
          .filter((cat) => cat.name.length > 0),
      });
    }
    return normalized;
  }, [initialProfiles]);

  const collator = useMemo(
    () => new Intl.Collator(["bn", "en"], { sensitivity: "base" }),
    [],
  );

  const categories = useMemo<CategoryOption[]>(() => {
    const map = new Map<number, CategoryOption>();
    for (const person of profiles) {
      const seenForPerson = new Set<number>();
      for (const cat of person.categories ?? []) {
        if (!cat.name || seenForPerson.has(cat.id)) continue;
        seenForPerson.add(cat.id);
        const existing = map.get(cat.id);
        if (existing) {
          existing.count += 1;
        } else {
          map.set(cat.id, { id: cat.id, name: cat.name, count: 1 });
        }
      }
    }
    return Array.from(map.values()).sort((a, b) => {
      if (b.count !== a.count) return b.count - a.count;
      return collator.compare(a.name, b.name);
    });
  }, [profiles, collator]);

  const selectedCategory = useMemo(
    () => categories.find((c) => c.id === selectedCategoryId) ?? null,
    [categories, selectedCategoryId],
  );

  const filteredProfiles = useMemo(() => {
    const query = search.trim().toLowerCase();

    const matches = profiles.filter((person) => {
      if (query) {
        const haystack = [
          person.name,
          person.current_role ?? "",
          person.summary ?? "",
          ...(person.categories?.map((c) => c.name) ?? []),
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      if (
        selectedCategoryId !== null &&
        !(person.categories ?? []).some((cat) => cat.id === selectedCategoryId)
      ) {
        return false;
      }
      return true;
    });

    if (sortMode === "az") {
      return [...matches].sort((a, b) => collator.compare(a.name, b.name));
    }
    if (sortMode === "za") {
      return [...matches].sort((a, b) => collator.compare(b.name, a.name));
    }
    return matches;
  }, [profiles, search, selectedCategoryId, sortMode, collator]);

  const hasFilters = search.trim().length > 0 || selectedCategoryId !== null;
  const totalCount = profiles.length;
  const filteredTotal = filteredProfiles.length;
  const maxPages = Math.max(1, Math.ceil(filteredTotal / PAGE_SIZE));
  const safeLoadedPages = Math.min(loadedPages, maxPages);
  const shownLimit = safeLoadedPages * PAGE_SIZE;

  const visibleProfiles = useMemo(
    () => filteredProfiles.slice(0, shownLimit),
    [filteredProfiles, shownLimit],
  );

  const shownCount = visibleProfiles.length;
  const remainingCount = Math.max(0, filteredTotal - shownCount);
  const hasMore = remainingCount > 0;
  const progressPercent =
    filteredTotal > 0 ? Math.min(100, (shownCount / filteredTotal) * 100) : 0;

  const remainingForCrawlers = useMemo(() => {
    if (hasFilters || !hasMore) return [];
    const shownIds = new Set(visibleProfiles.map((p) => p.id));
    return profiles.filter((p) => !shownIds.has(p.id));
  }, [hasFilters, hasMore, visibleProfiles, profiles]);

  const resetPagination = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setIsLoadingMore(false);
    setLoadedPages(1);
  }, []);

  const resetFilters = () => {
    setSearch("");
    setSelectedCategoryId(null);
    resetPagination();
  };

  const handleSearchChange = (value: string) => {
    setSearch(value);
    resetPagination();
  };

  const handleCategoryClick = (categoryId: number | null) => {
    setSelectedCategoryId((prev) =>
      categoryId !== null && prev === categoryId ? null : categoryId,
    );
    resetPagination();
  };

  const cycleSort = () => {
    setSortMode((current) =>
      current === "default" ? "az" : current === "az" ? "za" : "default",
    );
    resetPagination();
  };

  const handleLoadMore = () => {
    if (isLoadingMore || !hasMore) return;
    setIsLoadingMore(true);
    const targetPage = safeLoadedPages + 1;

    // Brief frame so spinner/skeleton state renders smoothly before appending cards
    timerRef.current = setTimeout(() => {
      setLoadedPages(targetPage);
      setIsLoadingMore(false);
      timerRef.current = null;
    }, 180);
  };

  const activeCategoryDescription = selectedCategory
    ? getCategoryDescription(selectedCategory.name)
    : null;

  const pendingSkeletonCount = Math.min(4, remainingCount);

  return (
    <section
      id="directory"
      aria-labelledby="directory-heading"
      className="space-y-5"
    >
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div className="space-y-1">
          <h2
            id="directory-heading"
            className="flex items-center gap-2 text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 sm:text-2xl"
          >
            <Users
              className="size-5 shrink-0 text-[var(--accent-ink)]"
              aria-hidden="true"
            />
            <span>ব্যক্তিত্ব ডিরেক্টরি</span>
          </h2>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            নাম, পেশা, জীবনী বা ক্যাটাগরি অনুযায়ী বাংলাদেশের বিশিষ্ট ব্যক্তিবর্গ খুঁজুন।
          </p>
        </div>
      </div>

      {/* Search + Sort + Category Chips */}
      <div
        role="search"
        aria-label="প্রোফাইল খুঁজুন ও ফিল্টার করুন"
        className="space-y-3"
      >
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <label htmlFor="profile-search" className="sr-only">
              নাম, পেশা বা ক্যাটাগরিতে খুঁজুন
            </label>
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-zinc-500 dark:text-zinc-400"
              aria-hidden="true"
            />
            <input
              id="profile-search"
              type="search"
              value={search}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="নাম, পেশা বা বিষয়ে খুঁজুন..."
              autoComplete="off"
              className="h-11 w-full rounded-[var(--radius-lg)] bg-zinc-400/10 pl-10 pr-10 text-sm text-zinc-900 placeholder:text-zinc-500 transition-colors hover:bg-zinc-400/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] dark:text-zinc-100 dark:placeholder:text-zinc-400"
            />
            {search && (
              <button
                type="button"
                onClick={() => handleSearchChange("")}
                aria-label="সার্চ মুছুন"
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-zinc-500 transition-colors hover:bg-zinc-400/20 hover:text-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] dark:text-zinc-400 dark:hover:text-zinc-100"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={cycleSort}
            aria-pressed={sortMode !== "default"}
            className={`inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-[var(--radius-lg)] px-4 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] ${
              sortMode !== "default"
                ? "bg-[var(--accent-soft)] text-[var(--accent-ink)]"
                : "bg-zinc-400/10 text-zinc-700 hover:bg-zinc-400/20 dark:text-zinc-200"
            }`}
          >
            {sortMode === "za" ? (
              <ArrowUpZA className="size-4 shrink-0" aria-hidden="true" />
            ) : (
              <ArrowDownAZ className="size-4 shrink-0" aria-hidden="true" />
            )}
            <span>
              {sortMode === "az"
                ? "ক–হ / A–Z"
                : sortMode === "za"
                  ? "হ–ক / Z–A"
                  : "বর্ণানুক্রমে সাজান"}
            </span>
          </button>
        </div>

        {/* Category Filter Chips */}
        {categories.length > 0 && (
          <div
            role="group"
            aria-label="ক্যাটাগরি ফিল্টার"
            className="flex flex-wrap gap-2"
          >
            <button
              type="button"
              onClick={() => handleCategoryClick(null)}
              aria-pressed={selectedCategoryId === null}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] ${
                selectedCategoryId === null
                  ? "bg-[var(--accent-primary)] text-[var(--accent-foreground)]"
                  : "bg-zinc-400/10 text-zinc-700 hover:bg-zinc-400/20 dark:text-zinc-300"
              }`}
            >
              <span>সবগুলো</span>
              <span className="opacity-75">{toBanglaDigits(totalCount)}</span>
            </button>

            {categories.map((cat) => {
              const isActive = selectedCategoryId === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleCategoryClick(cat.id)}
                  aria-pressed={isActive}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] ${
                    isActive
                      ? "bg-[var(--accent-primary)] text-[var(--accent-foreground)]"
                      : "bg-zinc-400/10 text-zinc-700 hover:bg-zinc-400/20 dark:text-zinc-300"
                  }`}
                >
                  <span>{cat.name}</span>
                  <span className="opacity-75">{toBanglaDigits(cat.count)}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Active Category Description */}
        {selectedCategory && activeCategoryDescription && (
          <p className="rounded-xl border border-zinc-200/80 bg-zinc-400/5 px-3.5 py-2.5 text-xs leading-relaxed text-zinc-700 dark:border-zinc-800/80 dark:text-zinc-300">
            <strong className="font-semibold text-zinc-900 dark:text-zinc-100">
              {selectedCategory.name}:
            </strong>{" "}
            {activeCategoryDescription}
          </p>
        )}

        {/* Result Count */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5 text-xs text-zinc-600 dark:text-zinc-400">
          <p aria-live="polite" className="text-xs">
            {loadError && totalCount === 0
              ? "তথ্য সার্ভারে সাময়িক সমস্যা দেখা দিয়েছে"
              : hasFilters
                ? `${toBanglaDigits(filteredTotal)} জনের মধ্যে ${toBanglaDigits(shownCount)} জন দেখানো হচ্ছে (মোট ${toBanglaDigits(totalCount)} জন)`
                : `${toBanglaDigits(totalCount)} জনের মধ্যে ${toBanglaDigits(shownCount)} জন দেখানো হচ্ছে`}
          </p>

          {hasFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 rounded-md px-2 py-1 font-medium text-[var(--accent-ink)] transition-colors hover:bg-[var(--accent-soft)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
            >
              <X className="size-3.5" aria-hidden="true" />
              <span>ফিল্টার মুছুন</span>
            </button>
          )}
        </div>
      </div>

      {/* Profile Grid / Empty / Error State */}
      {filteredTotal === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-[var(--radius-xl)] border border-zinc-200/80 bg-zinc-400/5 px-4 py-14 text-center dark:border-zinc-800/80">
          {loadError && totalCount === 0 ? (
            <AlertCircle
              className="mb-3 size-10 text-amber-600 dark:text-amber-400"
              aria-hidden="true"
            />
          ) : (
            <Users
              className="mb-3 size-10 text-zinc-400 dark:text-zinc-500"
              aria-hidden="true"
            />
          )}
          <p className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
            {loadError && totalCount === 0
              ? "এই মুহূর্তে প্রোফাইল তালিকা লোড করা যায়নি"
              : totalCount === 0
                ? "এখনো কোনো প্রোফাইল যুক্ত হয়নি"
                : "আপনার অনুসন্ধানের সাথে মিলে এমন কোনো প্রোফাইল পাওয়া যায়নি"}
          </p>
          <p className="mt-1.5 max-w-md text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
            {loadError && totalCount === 0
              ? "দয়া করে পেজটি রিলোড করুন অথবা কিছুক্ষণ পর আবার চেষ্টা করুন।"
              : totalCount === 0
                ? "সম্পাদকীয় দল শিগগিরই নতুন বিশিষ্ট ব্যক্তিবর্গের প্রোফাইল প্রকাশ করবে।"
                : "অন্য নাম বা পেশা লিখে খুঁজুন অথবা ক্যাটাগরি ফিল্টার পরিবর্তন করুন।"}
          </p>
          {hasFilters ? (
            <button
              type="button"
              onClick={resetFilters}
              className="mt-4 inline-flex items-center gap-1.5 rounded-[var(--radius-lg)] bg-[var(--accent-primary)] px-4 py-2 text-sm font-medium text-[var(--accent-foreground)] transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface-bg)]"
            >
              সব প্রোফাইল দেখুন
            </button>
          ) : (
            loadError && (
              <Link
                href="/bangladesh/public-figure"
                className="mt-4 inline-flex items-center gap-1.5 rounded-[var(--radius-lg)] bg-[var(--accent-primary)] px-4 py-2 text-sm font-medium text-[var(--accent-foreground)] transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
              >
                আবার চেষ্টা করুন
              </Link>
            )
          )}
        </div>
      ) : (
        <>
          <ul className={PROFILE_GRID_CLASS}>
            {visibleProfiles.map((person, idx) => (
              <li key={person.id} className="h-full">
                <PersonProfileCard
                  person={person}
                  headingLevel="h3"
                  priority={idx < 4}
                />
              </li>
            ))}

            {/* Inline skeleton cards while loading next batch to prevent CLS */}
            {isLoadingMore &&
              Array.from({ length: pendingSkeletonCount }).map((_, i) => (
                <li
                  key={`skeleton-${i}`}
                  aria-hidden="true"
                  className="flex h-full flex-col overflow-hidden rounded-[var(--radius-lg)] border border-[var(--surface-border)] bg-zinc-400/5 dark:bg-zinc-900/50"
                >
                  <div className="aspect-[4/3] w-full animate-pulse bg-zinc-400/15 sm:aspect-[5/4]" />
                  <div className="space-y-2 p-3.5 sm:p-4">
                    <div className="h-5 w-3/4 animate-pulse rounded bg-zinc-400/15" />
                    <div className="h-3.5 w-1/2 animate-pulse rounded bg-zinc-400/15" />
                    <div className="space-y-1.5 pt-1">
                      <div className="h-3 w-full animate-pulse rounded bg-zinc-400/15" />
                      <div className="h-3 w-5/6 animate-pulse rounded bg-zinc-400/15" />
                    </div>
                  </div>
                </li>
              ))}
          </ul>

          {/* Load More Control + Progress Indicator */}
          <div className="flex flex-col items-center gap-3 pt-4">
            <div className="flex w-full max-w-xs flex-col items-center gap-2">
              <p
                aria-live="polite"
                className="text-xs font-medium text-zinc-600 dark:text-zinc-400"
              >
                {hasMore
                  ? `${toBanglaDigits(filteredTotal)} জনের মধ্যে ${toBanglaDigits(shownCount)} জন দেখানো হচ্ছে`
                  : `সকল ${toBanglaDigits(filteredTotal)} জন ব্যক্তিত্ব দেখানো হয়েছে`}
              </p>
              <div
                aria-hidden="true"
                className="h-1 w-full overflow-hidden rounded-full bg-zinc-400/20"
              >
                <div
                  className="h-full rounded-full bg-[var(--accent-primary)] transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>

            {hasMore && (
              <>
                <button
                  type="button"
                  onClick={handleLoadMore}
                  disabled={isLoadingMore}
                  aria-busy={isLoadingMore}
                  className="inline-flex min-h-11 min-w-44 items-center justify-center gap-2 rounded-[var(--radius-lg)] border border-zinc-300 bg-zinc-400/10 px-6 py-2.5 text-sm font-semibold text-zinc-900 transition-colors hover:border-zinc-400 hover:bg-zinc-400/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] disabled:cursor-wait disabled:opacity-70 dark:border-zinc-700 dark:text-zinc-100 dark:hover:border-zinc-600"
                >
                  {isLoadingMore ? (
                    <>
                      <Loader2
                        className="size-4 animate-spin text-[var(--accent-ink)]"
                        aria-hidden="true"
                      />
                      <span>লোড হচ্ছে...</span>
                    </>
                  ) : (
                    <>
                      <span>আরও দেখুন</span>
                      <span className="text-xs font-normal text-zinc-600 dark:text-zinc-400">
                        (+{toBanglaDigits(Math.min(PAGE_SIZE, remainingCount))})
                      </span>
                      <ChevronDown className="size-4" aria-hidden="true" />
                    </>
                  )}
                </button>
              </>
            )}
          </div>

          {/* Crawlable quick index so SSR HTML exposes links to all remaining profiles */}
          {remainingForCrawlers.length > 0 && (
            <nav
              aria-label="পরবর্তী প্রোফাইল সূচি"
              className="rounded-2xl border border-zinc-200/80 bg-zinc-400/5 p-4 dark:border-zinc-800/80"
            >
              <p className="mb-2 text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                ডিরেক্টরির অন্যান্য বিশিষ্ট ব্যক্তিবর্গ:
              </p>
              <ul className="flex flex-wrap gap-2">
                {remainingForCrawlers.map((person) => (
                  <li key={person.id}>
                    <Link
                      href={`/bangladesh/public-figure/${encodeURIComponent(person.slug)}`}
                      className="inline-block rounded-md border border-zinc-200/80 px-2.5 py-1 text-xs text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-[var(--accent-ink)] dark:border-zinc-700/80 dark:text-zinc-300 dark:hover:bg-zinc-800"
                    >
                      {person.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </>
      )}
    </section>
  );
}
