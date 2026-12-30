"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import useSWRInfinite from "swr/infinite";
import {
  Landmark,
  Search,
  X,
} from "lucide-react";
import InfiniteScrollTrigger from "@/components/InfiniteScrollTrigger";
import ContentCard, { CONTENT_CARD_GRID_CLASS } from "@/components/ContentCard";

const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL || "https://admin.totthobox.com";
const fetcher = (url: string) => fetch(url).then((r) => r.json());

type Item = {
  id: number;
  title: string;
  slug: string;
  era?: string;
  start_year?: string | number;
  end_year?: string | number;
  is_featured?: boolean;
  description?: string;
  image_url?: string;
};

export default function HistoryClient({ initialData }: { initialData: any }) {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [era, setEra] = useState("");
  const [divisionId, setDivisionId] = useState("");
  const [districtId, setDistrictId] = useState("");
  const [thanaId, setThanaId] = useState("");

  const [divisions, setDivisions] = useState<{ id: number; name: string }[]>(
    [],
  );
  const [eras, setEras] = useState<string[]>([]);
  const [districts, setDistricts] = useState<{ id: number; name: string }[]>(
    [],
  );
  const [thanas, setThanas] = useState<{ id: number; name: string }[]>([]);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 400);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    fetch(`${API_BASE}/api/history-bd/filters`)
      .then((r) => r.json())
      .then((j) => {
        setDivisions(j.divisions || []);
        setEras(j.eras || []);
      })
      .catch(console.error);
  }, []);

  useEffect(() => {
    setDistrictId("");
    setThanaId("");
    setThanas([]);
    if (!divisionId) {
      setDistricts([]);
      return;
    }
    fetch(`${API_BASE}/api/history-bd/districts?division_id=${divisionId}`)
      .then((r) => r.json())
      .then((j) => setDistricts(j.data || []));
  }, [divisionId]);

  useEffect(() => {
    setThanaId("");
    if (!districtId) {
      setThanas([]);
      return;
    }
    fetch(`${API_BASE}/api/history-bd/thanas?district_id=${districtId}`)
      .then((r) => r.json())
      .then((j) => setThanas(j.data || []));
  }, [districtId]);

  const getKey = (pageIndex: number, prev: any) => {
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

  const { data, size, setSize, isValidating, error } = useSWRInfinite(
    getKey,
    fetcher,
    {
      fallbackData: initialData ? [initialData] : undefined,
      revalidateFirstPage: false,
      revalidateOnFocus: false,
    },
  );

  const items: Item[] = data?.flatMap((page) => page?.data ?? []) ?? [];
  const hasMore = data?.[data.length - 1]?.meta?.has_more ?? false;
  const total = data?.[0]?.meta?.total ?? 0;
  const isLoading = !data && !error;

  useEffect(() => {
    setSize(1);
  }, [debouncedSearch, era, divisionId, districtId, thanaId, setSize]);

  const loadMore = useCallback(() => {
    void setSize((current) => current + 1);
  }, [setSize]);

  const hasFilters = !!(search || era || divisionId || districtId || thanaId);

  const resetFilters = () => {
    setSearch("");
    setEra("");
    setDivisionId("");
    setDistrictId("");
    setThanaId("");
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 px-3 sm:px-4 py-6 sm:py-8">
      {/* Header */}
      <header className="space-y-2">
        <h1 className="text-2xl sm:text-3xl font-bold flex items-center gap-2.5 tracking-tight">
          <Landmark className="w-7 h-7" />
          বাংলাদেশের ইতিহাস ও ঐতিহ্য
        </h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          প্রাচীনকাল থেকে বর্তমান পর্যন্ত গৌরবময় ঐতিহাসিক প্রেক্ষাপট ও
          প্রত্নতাত্ত্বিক নিদর্শন
        </p>
      </header>

      {/* Search + Filters */}
      <div className="space-y-3">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 opacity-50" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="নামে, যুগে বা বিবরণে খুঁজুন..."
              className="w-full pl-10 pr-4 py-3 rounded-xl bg-zinc-400/10 text-sm outline-none hover:bg-zinc-400/15 transition"
            />
          </div>

          {hasFilters && (
            <button
              onClick={resetFilters}
              className="px-3.5 rounded-xl bg-zinc-400/10 hover:bg-zinc-400/20 transition"
              title="ফিল্টার মুছুন"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
          <select
            value={divisionId}
            onChange={(e) => setDivisionId(e.target.value)}
            className="min-w-32 rounded-xl bg-zinc-400/10 text-sm px-3 py-2.5 outline-none"
          >
            <option value="">সকল বিভাগ</option>
            {divisions.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>

          <select
            value={districtId}
            onChange={(e) => setDistrictId(e.target.value)}
            disabled={!divisionId}
            className="min-w-32 rounded-xl bg-zinc-400/10 text-sm px-3 py-2.5 outline-none disabled:opacity-50"
          >
            <option value="">সকল জেলা</option>
            {districts.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>

          <select
            value={thanaId}
            onChange={(e) => setThanaId(e.target.value)}
            disabled={!districtId}
            className="min-w-32 rounded-xl bg-zinc-400/10 text-sm px-3 py-2.5 outline-none disabled:opacity-50"
          >
            <option value="">সকল থানা</option>
            {thanas.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>

          <select
            value={era}
            onChange={(e) => setEra(e.target.value)}
            className="min-w-36 rounded-xl bg-zinc-400/10 text-sm px-3 py-2.5 outline-none"
          >
            <option value="">সকল যুগ</option>
            {eras.map((e) => (
              <option key={e} value={e}>
                {e}
              </option>
            ))}
          </select>
        </div>
      </div>

      {hasFilters && !isLoading && (
        <p className="text-xs text-zinc-500">{total}টি ফলাফল পাওয়া গেছে</p>
      )}

      {/* List */}
      <section aria-label="ঐতিহাসিক স্থানের তালিকা">
        {isLoading ? (
          <div className={CONTENT_CARD_GRID_CLASS}>
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="overflow-hidden rounded-[var(--radius-lg)] bg-zinc-400/10 animate-pulse"
              >
                <div className="aspect-video w-full bg-zinc-400/15" />
                <div className="space-y-2.5 p-4">
                  <div className="h-4 w-20 rounded bg-zinc-400/15" />
                  <div className="h-4 w-3/4 rounded bg-zinc-400/15" />
                  <div className="h-3 w-full rounded bg-zinc-400/15" />
                  <div className="h-3 w-5/6 rounded bg-zinc-400/15" />
                </div>
              </div>
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="text-center py-16 rounded-2xl bg-zinc-400/5">
            <Landmark className="w-10 h-10 mx-auto opacity-40 mb-3" />
            <p className="text-base font-medium">
              কোনো ঐতিহাসিক স্থান পাওয়া যায়নি
            </p>
            <p className="text-sm text-zinc-500 mt-1">
              অন্য কীওয়ার্ড বা ফিল্টার দিয়ে চেষ্টা করুন
            </p>
          </div>
        ) : (
          <div className={CONTENT_CARD_GRID_CLASS}>
            {items.map((item, idx) => (
              <ContentCard
                key={item.id}
                href={`/bangladesh/history/${encodeURIComponent(item.slug)}`}
                title={item.title}
                category={item.era || (item.is_featured ? "বিশেষ" : undefined)}
                html={item.description}
                imageUrl={item.image_url}
                section="বাংলাদেশের ইতিহাস"
                meta={
                  item.start_year || item.end_year
                    ? `${item.start_year ?? "?"} – ${item.end_year ?? "?"}`
                    : null
                }
                priority={idx < 3}
              />
            ))}
          </div>
        )}
      </section>

      <InfiniteScrollTrigger
        hasMore={hasMore}
        isLoading={isValidating}
        onLoadMore={loadMore}
        basePath="/bangladesh/history"
        currentPage={size}
      />

      {/* SEO + AdSense Content Block */}
      <section className="space-y-4 pt-8 border-t border-zinc-400/20">
        <h2 className="text-xl font-bold">
          বাংলাদেশের ঐতিহাসিক স্থান সম্পর্কে
        </h2>
        <div className="space-y-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
          <p>
            বাংলাদেশের ইতিহাস অত্যন্ত সমৃদ্ধ ও গৌরবময়। প্রাচীনকালের মৌর্য,
            গুপ্ত, পাল ও সেন যুগ থেকে শুরু করে মধ্যযুগের সুলতানি ও মুঘল আমল,
            ব্রিটিশ শাসন এবং ১৯৭১ সালের মহান মুক্তিযুদ্ধ — সবই এই দেশের
            অবিচ্ছেদ্য অংশ।
          </p>
          <p>
            এই পেজে আপনি বাংলাদেশের সকল জেলার প্রাচীন রাজপ্রাসাদ, জমিদার বাড়ি,
            প্রত্নতাত্ত্বিক নিদর্শন, দুর্গ, মসজিদ, মন্দির এবং অন্যান্য ঐতিহাসিক
            স্থানের তালিকা পাবেন। যুগ, বিভাগ বা জেলা অনুসারে ফিল্টার করে সহজেই
            প্রয়োজনীয় স্থান খুঁজে নিতে পারবেন।
          </p>
          <p>
            তথ্যবক্স থেকে নির্ভরযোগ্য ও হালনাগাদ তথ্য নিয়ে বাংলাদেশের গৌরবময়
            ইতিহাস ও ঐতিহ্য সম্পর্কে বিস্তারিত জানুন।
          </p>
        </div>
      </section>
    </div>
  );
}
