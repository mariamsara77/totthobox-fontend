import type { Metadata } from "next";
import Link from "next/link";
import EstablishmentClient from "./EstablishmentClient";
import EditorialSection from "@/components/EditorialSection";
import { bangladeshEstablishmentArticle } from "@/lib/content/sections/bangladesh-establishment";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "https://admin.totthobox.com";

async function getInitialData() {
  try {
    const response = await fetch(
      `${API_BASE}/api/establishment-bd?page=1&per_page=60`,
      { next: { revalidate: 1800, tags: ["establishment-bd-list"] } },
    );
    if (!response.ok) return null;
    return response.json();
  } catch (e) {
    console.error("[establishment] Failed to load initial data:", e);
    return null;
  }
}

export const revalidate = 1800;

export const metadata: Metadata = {
  title: "বাংলাদেশের সকল গুরুত্বপূর্ণ স্থাপনা ও প্রতিষ্ঠান | তথ্যবক্স",
  description:
    "বাংলাদেশের ৬৪ জেলার সরকারি-বেসরকারি প্রতিষ্ঠান, ঐতিহাসিক ভবন, শিক্ষা প্রতিষ্ঠান, হাসপাতাল, অফিস ও প্রয়োজনীয় স্থাপনাসমূহের সম্পূর্ণ তালিকা ও বিস্তারিত গাইড।",
  alternates: {
    canonical: "https://totthobox.com/bangladesh/establishment",
  },
  openGraph: {
    title: "বাংলাদেশের সকল গুরুত্বপূর্ণ স্থাপনা ও প্রতিষ্ঠান | তথ্যবক্স",
    description:
      "বাংলাদেশের ৬৪ জেলার সরকারি-বেসরকারি প্রতিষ্ঠান, ঐতিহাসিক ভবন ও প্রয়োজনীয় স্থাপনাসমূহের সম্পূর্ণ তালিকা।",
    url: "https://totthobox.com/bangladesh/establishment",
    siteName: "Totthobox",
    type: "website",
    locale: "bn_BD",
    images: [{ url: "https://totthobox.com/og-image.png", width: 1200, height: 630, alt: "Totthobox" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "বাংলাদেশের সকল গুরুত্বপূর্ণ স্থাপনা ও প্রতিষ্ঠান | তথ্যবক্স",
    description:
      "বাংলাদেশের ৬৪ জেলার সরকারি-বেসরকারি প্রতিষ্ঠান, ঐতিহাসিক ভবন ও প্রয়োজনীয় স্থাপনাসমূহের সম্পূর্ণ তালিকা।",
    images: [{ url: "https://totthobox.com/og-image.png", alt: "Totthobox" }],
  },
};

export default async function EstablishmentPage() {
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
      <EstablishmentClient initialData={initialData} />
      <EditorialSection article={bangladeshEstablishmentArticle} />
      {remainingLinks.length > 0 && (
        <nav
          aria-label="বাংলাদেশের স্থাপনা আর্কাইভ সূচি"
          className="rounded-2xl border border-zinc-200 dark:border-zinc-800 p-4 sm:p-5 space-y-3"
        >
          <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            আরও স্থাপনা ও প্রতিষ্ঠান
          </h2>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5 text-xs sm:text-sm">
            {remainingLinks.map((item) => (
              <li key={String(item.slug)}>
                <Link
                  href={`/bangladesh/establishment/${encodeURIComponent(String(item.slug))}`}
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
