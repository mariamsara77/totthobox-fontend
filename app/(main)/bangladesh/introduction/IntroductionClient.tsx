"use client";

import React, { useState, useEffect } from "react";
import useSWR from "swr";
import { Map, Search, X } from "lucide-react";
import CreatorList from "@/components/creators/CreatorList";
import ContentCard, { CONTENT_CARD_GRID_CLASS } from "@/components/ContentCard";

const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL || "https://admin.totthobox.com";
const fetcher = (url: string) => fetch(url).then((r) => r.json());

type IntroItem = {
  id: number;
  title: string;
  slug: string;
  intro_category?: string;
  description?: string;
  image_url?: string;
};

export default function IntroductionClient({ initialData }: { initialData: any }) {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 400);
    return () => clearTimeout(t);
  }, [search]);

  const { data, error, isLoading } = useSWR(
    `${API_BASE}/api/intro-bd?search=${encodeURIComponent(debouncedSearch)}`,
    fetcher,
    {
      fallbackData: initialData,
      revalidateOnFocus: false,
      revalidateOnMount: !initialData,
      keepPreviousData: true,
    },
  );

  const grouped: Record<string, IntroItem[]> = data?.data || {};
  const total = data?.total ?? 0;
  const hasSearch = !!debouncedSearch;

  return (
    <div className="max-w-5xl mx-auto space-y-8 px-4 py-6 sm:py-8">
      {/* Header */}
      <header className="flex items-start justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight flex items-center gap-2.5">
            <Map className="w-7 h-7" />
            বাংলাদেশের পরিচিতি
          </h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            সকল বিভাগ, জেলা, ইতিহাস, সংস্কৃতি ও গুরুত্বপূর্ণ তথ্য এক জায়গায়
          </p>
        </div>

        {/* Creators */}
        <CreatorList type="intro-bd" />
      </header>

      {/* Search */}
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 opacity-50" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="বিভাগ, জেলা বা শিরোনাম দিয়ে খুঁজুন..."
            className="w-full pl-10 pr-4 py-3 rounded-xl bg-zinc-400/10 text-sm outline-none hover:bg-zinc-400/15 transition"
          />
        </div>
        {search && (
          <button
            onClick={() => setSearch("")}
            className="px-3.5 rounded-xl bg-zinc-400/10 hover:bg-zinc-400/20 transition"
            title="মুছুন"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {hasSearch && !isLoading && (
        <p className="text-xs text-zinc-500">
          “{debouncedSearch}” এর জন্য {total}টি ফলাফল পাওয়া গেছে
        </p>
      )}

      {/* Grouped List */}
      <section className="space-y-10">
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
        ) : error && Object.keys(grouped).length === 0 ? (
          <div className="text-center py-16 rounded-2xl bg-zinc-400/5">
            <p className="text-base font-medium">ডেটা লোড করতে সমস্যা হয়েছে</p>
            <p className="text-sm opacity-60 mt-1">পরে আবার চেষ্টা করুন</p>
          </div>
        ) : Object.keys(grouped).length === 0 ? (
          <div className="text-center py-16 rounded-2xl bg-zinc-400/5">
            <Map className="w-10 h-10 mx-auto opacity-40 mb-3" />
            <p className="text-base font-medium">কোনো তথ্য পাওয়া যায়নি</p>
            <p className="text-sm opacity-60 mt-1">
              অন্য কীওয়ার্ড দিয়ে চেষ্টা করুন
            </p>
          </div>
        ) : (
          Object.entries(grouped).map(([category, items], groupIdx) => (
            <div key={category} className="space-y-4">
              <div className="flex justify-center">
                <span className="px-4 py-1.5 rounded-full bg-zinc-400/10 text-xs font-bold uppercase tracking-widest">
                  {category}
                </span>
              </div>

              <div className={CONTENT_CARD_GRID_CLASS}>
                {items.map((item, idx) => (
                  <ContentCard
                    key={item.id}
                    href={`/bangladesh/introduction/${encodeURIComponent(item.slug)}`}
                    title={item.title}
                    category={item.intro_category || category}
                    html={item.description}
                    imageUrl={item.image_url}
                    section="বাংলাদেশের পরিচিতি"
                    priority={groupIdx === 0 && idx < 3}
                  />
                ))}
              </div>
            </div>
          ))
        )}
      </section>

      {/* SEO + AdSense Content Block */}
      <section className="space-y-4 pt-8 border-t border-zinc-400/20">
        <h2 className="text-xl font-bold">বাংলাদেশের পরিচিতি সম্পর্কে</h2>
        <div className="space-y-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
          <p>
            বাংলাদেশ একটি সমৃদ্ধ ইতিহাস, বৈচিত্র্যময় সংস্কৃতি এবং অনন্য ভৌগোলিক
            বৈশিষ্ট্যের দেশ। এখানে ৮টি বিভাগ ও ৬৪টি জেলা রয়েছে। প্রতিটি অঞ্চলের
            নিজস্ব ঐতিহ্য, ভাষা, খাদ্য ও জীবনধারা আছে।
          </p>
          <p>
            এই পেজে আপনি বাংলাদেশের সকল বিভাগ, জেলা এবং সাধারণ তথ্যের বিস্তারিত
            তালিকা পাবেন। সার্চ ব্যবহার করে সহজেই প্রয়োজনীয় তথ্য খুঁজে নিতে
            পারবেন। প্রতিটি আইটেমের বিস্তারিত বিবরণ, ছবি ও পরিসংখ্যান দেওয়া আছে।
          </p>
          <p>
            তথ্যবক্স থেকে বাংলাদেশ সম্পর্কিত নির্ভরযোগ্য, হালনাগাদ ও সহজবোধ্য
            তথ্য এক জায়গায় পেয়ে যান। ভ্রমণ, শিক্ষা বা সাধারণ জ্ঞানের জন্য এই
            রিসোর্সটি অত্যন্ত উপকারী।
          </p>
        </div>
      </section>
    </div>
  );
}
