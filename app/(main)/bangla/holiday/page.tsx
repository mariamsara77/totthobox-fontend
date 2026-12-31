import type { Metadata } from 'next';
import Link from 'next/link';
import HolidaysClient from './HolidaysClient';
import EditorialSection from "@/components/EditorialSection";
import { banglaHolidayArticle } from "@/lib/content/sections/bangla-holiday";
import { buildAlternates } from "@/lib/seo/metadata-helpers";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "https://admin.totthobox.com";

async function getInitialData() {
  try {
    const response = await fetch(
      `${API_BASE}/api/holidays?page=1&per_page=60`,
      { next: { revalidate: 1800, tags: ["holidays-list"] } },
    );
    if (!response.ok) return null;
    return response.json();
  } catch (e) {
    console.error("[holidays] Failed to load initial data:", e);
    return null;
  }
}

export const revalidate = 1800;

export const metadata: Metadata = {
  title: "সরকারি ও ঐচ্ছিক ছুটির তালিকা ২০২৬",
  description:
    "বাংলাদেশের ২০২৬ সালের সরকারি, ঐচ্ছিক ও ধর্মীয় ছুটির সম্পূর্ণ তালিকা। বছর, ছুটির ধরন, মাস ও তারিখ অনুযায়ী সহজেই খুঁজুন ও জানুন।",
  alternates: buildAlternates("/bangla/holiday"),
  openGraph: {
    title: "সরকারি ও ঐচ্ছিক ছুটির তালিকা ২০২৬ | তথ্যবক্স",
    description:
      "বাংলাদেশের ২০২৬ সালের সরকারি, ঐচ্ছিক ও ধর্মীয় ছুটির সম্পূর্ণ তালিকা। বছর, ছুটির ধরন, মাস ও তারিখ অনুযায়ী সহজেই খুঁজুন।",
    url: "https://totthobox.com/bangla/holiday",
    siteName: "Totthobox",
    type: "website",
    locale: "bn_BD",
    images: [{ url: "https://totthobox.com/og-image.png", width: 1200, height: 630, alt: "Totthobox" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "সরকারি ও ঐচ্ছিক ছুটির তালিকা ২০২৬ | Totthobox",
    description: "বাংলাদেশের ২০২৬ সালের সরকারি, ঐচ্ছিক ও ধর্মীয় ছুটির সম্পূর্ণ তালিকা।",
    images: [{ url: "https://totthobox.com/og-image.png", alt: "Totthobox" }],
  },
};

export default async function HolidaysPage() {
  const fullData = await getInitialData();
  const allItems: Array<{ id?: number | string; slug?: string; title?: string }> =
    Array.isArray(fullData?.data) ? fullData.data : [];
  const initialLimit = 15;
  const remainingLinks = allItems
    .slice(initialLimit)
    .filter((item) => item?.slug && item?.title);

  const initialData =
    fullData && Array.isArray(fullData.data)
      ? {
          ...fullData,
          data: fullData.data.slice(0, initialLimit),
          meta: {
            ...(fullData.meta || {}),
            current_page: 1,
            per_page: initialLimit,
            has_more: allItems.length > initialLimit || Boolean(fullData.meta?.has_more),
          },
        }
      : fullData;

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-4 py-6 sm:py-8 space-y-8">
      <HolidaysClient initialData={initialData} />
      <EditorialSection article={banglaHolidayArticle} />
      {remainingLinks.length > 0 && (
        <nav
          aria-label="সরকারি ও ঐচ্ছিক ছুটির আর্কাইভ সূচি"
          className="rounded-2xl border border-zinc-200 dark:border-zinc-800 p-4 sm:p-5 space-y-3"
        >
          <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            আরও সরকারি ও ঐচ্ছিক ছুটির তালিকা
          </h2>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5 text-xs sm:text-sm">
            {remainingLinks.map((item) => (
              <li key={String(item.slug)}>
                <Link
                  href={`/bangla/holiday/${encodeURIComponent(String(item.slug))}`}
                  className="text-zinc-700 dark:text-zinc-300 hover:underline line-clamp-1"
                >
                  {item.title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </div>
  );
}