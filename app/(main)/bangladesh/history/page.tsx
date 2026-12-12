import type { Metadata } from "next";
import Link from "next/link";
import HistoryClient from "./HistoryClient";
import EditorialSection from "@/components/EditorialSection";
import { bangladeshHistoryArticle } from "@/lib/content/sections/bangladesh-history";

export const revalidate = 1800;

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "https://admin.totthobox.com";

async function getInitialData() {
  try {
    const response = await fetch(
      `${API_BASE}/api/history-bd?page=1&per_page=60`,
      { next: { revalidate: 1800, tags: ["history-bd-list"] } },
    );
    if (!response.ok) return null;
    return response.json();
  } catch (e) {
    console.error("[history] Failed to load initial data:", e);
    return null;
  }
}

export const metadata: Metadata = {
  title: "বাংলাদেশের ইতিহাস - প্রাচীনকাল থেকে বর্তমান | তথ্যবক্স",
  description:
    "প্রাচীনকাল, মধ্যযুগ ও মুক্তিযুদ্ধের গৌরবময় ইতিহাসসহ বাংলাদেশের ৬৪ জেলার ঐতিহাসিক স্থান, প্রত্নতাত্ত্বিক নিদর্শন ও ঐতিহ্যের সম্পূর্ণ বিবরণ।",
  alternates: {
    canonical: "https://totthobox.com/bangladesh/history",
  },
  openGraph: {
    title: "বাংলাদেশের ইতিহাস - প্রাচীনকাল থেকে বর্তমান | তথ্যবক্স",
    description:
      "প্রাচীনকাল, মধ্যযুগ ও মুক্তিযুদ্ধের গৌরবময় ইতিহাসসহ বাংলাদেশের ৬৪ জেলার ঐতিহাসিক স্থান ও প্রত্নতাত্ত্বিক নিদর্শনের বিবরণ।",
    url: "https://totthobox.com/bangladesh/history",
    siteName: "Totthobox",
    type: "website",
    locale: "bn_BD",
    images: [{ url: "https://totthobox.com/og-image.png" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "বাংলাদেশের ইতিহাস - প্রাচীনকাল থেকে বর্তমান | তথ্যবক্স",
    description:
      "প্রাচীনকাল, মধ্যযুগ ও মুক্তিযুদ্ধের গৌরবময় ইতিহাসসহ বাংলাদেশের ৬৪ জেলার ঐতিহাসিক স্থান ও প্রত্নতাত্ত্বিক নিদর্শনের বিবরণ।",
    images: [{ url: "https://totthobox.com/og-image.png", alt: "Totthobox" }],
  },
};

export default async function HistoryPage() {
  const fullData = await getInitialData();
  const allItems: Array<{ id?: number | string; slug?: string; title?: string }> =
    Array.isArray(fullData?.data) ? fullData.data : [];
  const initialLimit = 10;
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
    <div className="max-w-2xl mx-auto px-3 sm:px-4 py-6 sm:py-8 space-y-8">
      <HistoryClient initialData={initialData} />
      <EditorialSection article={bangladeshHistoryArticle} />
      {remainingLinks.length > 0 && (
        <nav
          aria-label="বাংলাদেশের ইতিহাস আর্কাইভ সূচি"
          className="rounded-2xl border border-zinc-200 dark:border-zinc-800 p-4 sm:p-5 space-y-3"
        >
          <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            আরও ঐতিহাসিক স্থান ও নিবন্ধ
          </h2>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5 text-xs sm:text-sm">
            {remainingLinks.map((item) => (
              <li key={String(item.slug)}>
                <Link
                  href={`/bangladesh/history/${encodeURIComponent(String(item.slug))}`}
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
