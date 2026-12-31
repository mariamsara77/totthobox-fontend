"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import useSWRInfinite from "swr/infinite";
import {
  ArrowRight,
  Calendar,
  ChevronDown,
  Landmark,
  Loader2,
  MapPin,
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

export type HistoryItem = {
  id: number;
  title: string;
  slug: string;
  era?: string | null;
  start_year?: string | number | null;
  end_year?: string | number | null;
  is_featured?: boolean;
  description?: string | null;
  image_url?: string | null;
  thana?: string | null;
  district?: string | null;
  division?: string | null;
};

export type HistoryPageResponse = {
  data: HistoryItem[];
  meta?: {
    current_page?: number;
    per_page?: number;
    total?: number;
    last_page?: number;
    has_more?: boolean;
  };
};

const BANGLA_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];

function toBanglaDigits(value: number): string {
  return String(value).replace(/\d/g, (d) => BANGLA_DIGITS[Number(d)] ?? d);
}

function makeExcerpt(html?: string | null, maxLen = 125): string | null {
  const plain = stripHtmlToText(html || "");
  if (!plain) return null;
  if (plain.length <= maxLen) return plain;
  return `${truncateAtWordBoundary(plain, maxLen)}…`;
}

function formatLocation(item: HistoryItem): string {
  return [item.thana, item.district, item.division]
    .map((v) => v?.trim() || "")
    .filter((v) => v.length > 0 && v.toLowerCase() !== "null")
    .join(", ");
}

function formatYears(item: HistoryItem): string | null {
  if (!item.start_year && !item.end_year) return null;
  if (item.start_year && item.end_year) {
    return `${item.start_year} – ${item.end_year}`;
  }
  return String(item.start_year || item.end_year);
}

export default function HistoryClient({
  initialData,
}: {
  initialData: HistoryPageResponse | null;
}) {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [era, setEra] = useState("");
  const [divisionId, setDivisionId] = useState("");
  const [districtId, setDistrictId] = useState("");
  const [thanaId, setThanaId] = useState("");

  const [divisions, setDivisions] = useState<{ id: number; name: string }[]>([]);
  const [eras, setEras] = useState<string[]>([]);
  const [districts, setDistricts] = useState<{ id: number; name: string }[]>([]);
  const [thanas, setThanas] = useState<{ id: number; name: string }[]>([]);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 350);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    fetch(`${API_BASE}/api/history-bd/filters`)
      .then((r) => r.json())
      .then((j: { divisions?: { id: number; name: string }[]; eras?: string[] }) => {
        setDivisions(j.divisions || []);
        setEras(j.eras || []);
      })
      .catch(() => {});
  }, []);

  const handleDivisionChange = (nextDivisionId: string) => {
    setDivisionId(nextDivisionId);
    setDistrictId("");
    setThanaId("");
    setThanas([]);
    if (!nextDivisionId) {
      setDistricts([]);
      return;
    }
    fetch(`${API_BASE}/api/history-bd/districts?division_id=${nextDivisionId}`)
      .then((r) => r.json())
      .then((j: { data?: { id: number; name: string }[] }) =>
        setDistricts(j.data || []),
      )
      .catch(() => setDistricts([]));
  };

  const handleDistrictChange = (nextDistrictId: string) => {
    setDistrictId(nextDistrictId);
    setThanaId("");
    if (!nextDistrictId) {
      setThanas([]);
      return;
    }
    fetch(`${API_BASE}/api/history-bd/thanas?district_id=${nextDistrictId}`)
      .then((r) => r.json())
      .then((j: { data?: { id: number; name: string }[] }) =>
        setThanas(j.data || []),
      )
      .catch(() => setThanas([]));
  };

  const getKey = (
    pageIndex: number,
    prev: HistoryPageResponse | null,
  ): string | null => {
    if (prev && !prev.meta?.has_more) return null;
    const p = new URLSearchParams();
    p.set("page", String(pageIndex + 1));
    p.set("per_page", "10");
    if (debouncedSearch) p.set("search", debouncedSearch);
    if (era) p.set("era", era);
    if (divisionId) p.set("division_id", divisionId);
    if (districtId) p.set("district_id", districtId);
    if (thanaId) p.set("thana_id", thanaId);
    return `${API_BASE}/api/history-bd?${p.toString()}`;
  };

  const { data, setSize, isValidating, error } =
    useSWRInfinite<HistoryPageResponse>(getKey, fetcher, {
      fallbackData: initialData ? [initialData] : undefined,
      revalidateFirstPage: false,
      revalidateOnFocus: false,
    });

  // Deduplicate by id across pages
  const rawItems = data?.flatMap((page) => page?.data ?? []) ?? [];
  const seenIds = new Set<number>();
  const items: HistoryItem[] = [];
  for (const item of rawItems) {
    if (!item || seenIds.has(item.id)) continue;
    seenIds.add(item.id);
    items.push(item);
  }

  const hasMore = data?.[data.length - 1]?.meta?.has_more ?? false;
  const total = data?.[0]?.meta?.total ?? items.length;
  const isInitialLoading = !data && !error;
  const hasFilters = Boolean(
    search || era || divisionId || districtId || thanaId,
  );

  const resetFilters = () => {
    setSearch("");
    setDebouncedSearch("");
    setEra("");
    setDivisionId("");
    setDistrictId("");
    setThanaId("");
    setDistricts([]);
    setThanas([]);
    void setSize(1);
  };

  const spotlightItem = !hasFilters && items.length > 0 ? items[0] : null;
  const spotlightImg = spotlightItem
    ? toAbsoluteImageUrl(spotlightItem.image_url)
    : null;
  const spotlightLocation = spotlightItem ? formatLocation(spotlightItem) : "";
  const spotlightYears = spotlightItem ? formatYears(spotlightItem) : null;
  const gridItems = spotlightItem ? items.slice(1) : items;

  return (
    <div className="w-full min-w-0 space-y-7 overflow-x-clip">
      {/* Header */}
      <header className="flex items-start justify-between gap-4 rounded-2xl border border-zinc-200/80 bg-zinc-400/5 p-5 dark:border-zinc-800/80 sm:p-6">
        <div className="min-w-0 space-y-2">
          <p className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs font-medium text-[var(--accent-ink)]">
            <Landmark className="size-3.5" aria-hidden="true" />
            <span>বাংলাদেশ ইতিহাস আর্কাইভ</span>
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 sm:text-3xl">
            বাংলাদেশের ইতিহাস ও ঐতিহ্য
          </h1>
          <p className="max-w-3xl text-sm leading-[1.75] text-zinc-600 dark:text-zinc-400 sm:text-base">
            প্রাচীনকাল থেকে বর্তমান পর্যন্ত গৌরবময় ঐতিহাসিক ঘটনা, যুগভিত্তিক
            প্রেক্ষাপট ও প্রত্নতাত্ত্বিক নিদর্শনের প্রামাণ্য সংকলন।
          </p>
        </div>

        {/* Preserve existing তথ্য প্রদানকারীগণ layout intact */}
        <CreatorList type="history-bd" />
      </header>

      {/* Search + Filters */}
      <div className="space-y-3" role="search" aria-label="ইতিহাস খুঁজুন">
        <div className="flex gap-2">
          <div className="relative flex-1 min-w-0">
            <label htmlFor="history-search" className="sr-only">
              নামে, যুগে বা বিবরণে খুঁজুন
            </label>
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-zinc-500 dark:text-zinc-400"
              aria-hidden="true"
            />
            <input
              id="history-search"
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                void setSize(1);
              }}
              placeholder="নামে, যুগে বা বিবরণে খুঁজুন..."
              className="h-11 w-full rounded-xl bg-zinc-400/10 pl-10 pr-4 text-sm text-zinc-900 placeholder:text-zinc-500 transition-colors hover:bg-zinc-400/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] dark:text-zinc-100 dark:placeholder:text-zinc-400"
            />
          </div>

          {hasFilters && (
            <button
              type="button"
              onClick={resetFilters}
              aria-label="ফিল্টার মুছুন"
              className="inline-flex h-11 shrink-0 items-center justify-center rounded-xl bg-zinc-400/10 px-3.5 text-zinc-700 transition-colors hover:bg-zinc-400/20 dark:text-zinc-200"
            >
              <X className="size-5" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1">
          <select
            aria-label="যুগ নির্বাচন করুন"
            value={era}
            onChange={(e) => {
              setEra(e.target.value);
              void setSize(1);
            }}
            className="h-10 min-w-36 rounded-xl bg-zinc-400/10 px-3 text-sm text-zinc-900 outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] dark:text-zinc-100"
          >
            <option value="">সকল যুগ</option>
            {eras.map((e) => (
              <option key={e} value={e}>
                {e}
              </option>
            ))}
          </select>

          <select
            aria-label="বিভাগ নির্বাচন করুন"
            value={divisionId}
            onChange={(e) => {
              handleDivisionChange(e.target.value);
              void setSize(1);
            }}
            className="h-10 min-w-32 rounded-xl bg-zinc-400/10 px-3 text-sm text-zinc-900 outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] dark:text-zinc-100"
          >
            <option value="">সকল বিভাগ</option>
            {divisions.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>

          <select
            aria-label="জেলা নির্বাচন করুন"
            value={districtId}
            onChange={(e) => {
              handleDistrictChange(e.target.value);
              void setSize(1);
            }}
            disabled={!divisionId}
            className="h-10 min-w-32 rounded-xl bg-zinc-400/10 px-3 text-sm text-zinc-900 outline-none disabled:opacity-50 focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] dark:text-zinc-100"
          >
            <option value="">সকল জেলা</option>
            {districts.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>

          <select
            aria-label="থানা নির্বাচন করুন"
            value={thanaId}
            onChange={(e) => {
              setThanaId(e.target.value);
              void setSize(1);
            }}
            disabled={!districtId}
            className="h-10 min-w-32 rounded-xl bg-zinc-400/10 px-3 text-sm text-zinc-900 outline-none disabled:opacity-50 focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] dark:text-zinc-100"
          >
            <option value="">সকল থানা</option>
            {thanas.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {!isInitialLoading && items.length > 0 && (
        <p aria-live="polite" className="text-xs text-zinc-500 dark:text-zinc-400">
          {hasFilters
            ? `${toBanglaDigits(total)}টি ফলাফল পাওয়া গেছে`
            : `${toBanglaDigits(total)}টি ঐতিহাসিক নিবন্ধের মধ্যে ${toBanglaDigits(items.length)}টি দেখানো হচ্ছে`}
        </p>
      )}

      {/* List */}
      <section aria-label="ঐতিহাসিক স্থানের তালিকা" className="space-y-6">
        {isInitialLoading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="space-y-2.5 rounded-xl border border-zinc-200/80 bg-zinc-400/5 p-4 dark:border-zinc-800/80"
              >
                <div className="h-4 w-20 animate-pulse rounded-full bg-zinc-400/15" />
                <div className="h-5 w-3/4 animate-pulse rounded bg-zinc-400/15" />
                <div className="h-3 w-full animate-pulse rounded bg-zinc-400/15" />
              </div>
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-2xl border border-zinc-200/80 bg-zinc-400/5 px-4 py-14 text-center dark:border-zinc-800/80">
            <Landmark
              className="mx-auto mb-3 size-10 text-zinc-400"
              aria-hidden="true"
            />
            <p className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
              কোনো ঐতিহাসিক স্থান পাওয়া যায়নি
            </p>
            <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
              অন্য কীওয়ার্ড বা ফিল্টার দিয়ে চেষ্টা করুন।
            </p>
          </div>
        ) : (
          <>
            {/* Featured Historical Spotlight */}
            {spotlightItem && (
              <Link
                href={`/bangladesh/history/${encodeURIComponent(spotlightItem.slug)}`}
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
                      <span>{spotlightItem.era || "বিশেষ নিবন্ধ"}</span>
                    </span>
                    <h2 className="text-lg font-bold leading-snug text-zinc-900 transition-colors group-hover:text-[var(--accent-ink)] dark:text-zinc-100 sm:text-xl">
                      {spotlightItem.title}
                    </h2>
                    {(spotlightYears || spotlightLocation) && (
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-zinc-500 dark:text-zinc-400">
                        {spotlightYears && (
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="size-3.5 shrink-0" aria-hidden="true" />
                            <span>{spotlightYears}</span>
                          </span>
                        )}
                        {spotlightLocation && (
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
                            <span>{spotlightLocation}</span>
                          </span>
                        )}
                      </div>
                    )}
                    {makeExcerpt(
                      spotlightItem.description,
                      spotlightImg ? 160 : 220,
                    ) && (
                      <p className="line-clamp-3 text-sm leading-[1.75] text-zinc-600 dark:text-zinc-400">
                        {makeExcerpt(
                          spotlightItem.description,
                          spotlightImg ? 160 : 220,
                        )}
                      </p>
                    )}
                  </div>
                  <span className="inline-flex items-center gap-1 text-sm font-semibold text-[var(--accent-ink)]">
                    <span>বিস্তারিত পড়ুন</span>
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </span>
                </div>
              </Link>
            )}

            {/* Adaptive Image-Present vs Image-Less Editorial Timeline Cards */}
            {gridItems.length > 0 && (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {gridItems.map((item) => {
                  const img = toAbsoluteImageUrl(item.image_url);
                  const location = formatLocation(item);
                  const years = formatYears(item);
                  const badge =
                    item.era || (item.is_featured ? "বিশেষ" : null);
                  const excerpt = makeExcerpt(item.description, img ? 110 : 135);
                  const href = `/bangladesh/history/${encodeURIComponent(item.slug)}`;

                  if (!img) {
                    return (
                      <Link
                        key={item.id}
                        href={href}
                        className="group flex h-full flex-col justify-between gap-3 rounded-r-xl rounded-l-sm border border-zinc-200/80 border-l-2 border-l-[var(--accent-primary)] bg-zinc-400/5 p-4 transition-colors hover:border-zinc-400/40 hover:bg-zinc-400/10 dark:border-zinc-800/80 dark:border-l-[var(--accent-primary)]"
                      >
                        <div className="space-y-2">
                          {badge && (
                            <span className="inline-block rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 text-xs font-medium text-[var(--accent-ink)]">
                              {badge}
                            </span>
                          )}
                          <h2 className="line-clamp-2 text-base font-bold leading-snug text-zinc-900 transition-colors group-hover:text-[var(--accent-ink)] dark:text-zinc-100">
                            {item.title}
                          </h2>
                          {(years || location) && (
                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-zinc-500 dark:text-zinc-400">
                              {years && (
                                <span className="inline-flex items-center gap-1">
                                  <Calendar className="size-3.5 shrink-0" aria-hidden="true" />
                                  <span>{years}</span>
                                </span>
                              )}
                              {location && (
                                <span className="inline-flex items-center gap-1 truncate">
                                  <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
                                  <span className="truncate">{location}</span>
                                </span>
                              )}
                            </div>
                          )}
                          {excerpt && (
                            <p className="line-clamp-3 text-xs leading-[1.75] text-zinc-600 dark:text-zinc-400 sm:text-sm">
                              {excerpt}
                            </p>
                          )}
                        </div>
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-zinc-600 group-hover:text-[var(--accent-ink)] dark:text-zinc-400">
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
                        {badge && (
                          <span className="w-fit rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 text-xs font-medium text-[var(--accent-ink)]">
                            {badge}
                          </span>
                        )}
                        <h2 className="line-clamp-2 text-base font-bold leading-snug text-zinc-900 transition-colors group-hover:text-[var(--accent-ink)] dark:text-zinc-100">
                          {item.title}
                        </h2>
                        {(years || location) && (
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-zinc-500 dark:text-zinc-400">
                            {years && (
                              <span className="inline-flex items-center gap-1">
                                <Calendar className="size-3.5 shrink-0" aria-hidden="true" />
                                <span>{years}</span>
                              </span>
                            )}
                            {location && (
                              <span className="inline-flex items-center gap-1 truncate">
                                <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
                                <span className="truncate">{location}</span>
                              </span>
                            )}
                          </div>
                        )}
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
              <div className="flex justify-center pt-2">
                <button
                  type="button"
                  onClick={() => void setSize((s) => s + 1)}
                  disabled={isValidating}
                  aria-busy={isValidating}
                  className="inline-flex min-h-11 min-w-44 items-center justify-center gap-2 rounded-xl border border-zinc-300 bg-zinc-400/10 px-6 py-2.5 text-sm font-semibold text-zinc-900 transition-colors hover:border-zinc-400 hover:bg-zinc-400/20 disabled:cursor-wait disabled:opacity-70 dark:border-zinc-700 dark:text-zinc-100"
                >
                  {isValidating ? (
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
                      <ChevronDown className="size-4" aria-hidden="true" />
                    </>
                  )}
                </button>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}
