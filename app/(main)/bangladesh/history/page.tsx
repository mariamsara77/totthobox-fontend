import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, ShieldCheck } from "lucide-react";
import HistoryClient, { type HistoryPageResponse } from "./HistoryClient";
import EditorialSection from "@/components/EditorialSection";
import BreadcrumbStructuredData from "@/components/seo/BreadcrumbStructuredData";
import { bangladeshHistoryArticle } from "@/lib/content/sections/bangladesh-history";

export const revalidate = 1800;

const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL || "https://admin.totthobox.com";
const SITE_URL = "https://totthobox.com";
const CANONICAL_URL = `${SITE_URL}/bangladesh/history`;

async function getInitialData(): Promise<HistoryPageResponse | null> {
  try {
    const response = await fetch(`${API_BASE}/api/history-bd?page=1&per_page=60`, {
      next: { revalidate: 1800, tags: ["history-bd-list"] },
    });
    if (!response.ok) return null;
    return (await response.json()) as HistoryPageResponse;
  } catch (e) {
    console.error("[history] Failed to load initial data:", e);
    return null;
  }
}

export const metadata: Metadata = {
  title: "বাংলাদেশের ইতিহাস — প্রাচীনকাল থেকে বর্তমান",
  description:
    "প্রাচীনকাল, মধ্যযুগ, ব্রিটিশবিরোধী আন্দোলন ও মুক্তিযুদ্ধের গৌরবময় ইতিহাসসহ বাংলাদেশের ৬৪ জেলার ঐতিহাসিক স্থান ও প্রত্নতাত্ত্বিক নিদর্শনের বিবরণ।",
  alternates: {
    canonical: CANONICAL_URL,
    languages: {
      "bn-BD": CANONICAL_URL,
      "x-default": CANONICAL_URL,
    },
  },
  openGraph: {
    title: "বাংলাদেশের ইতিহাস — প্রাচীনকাল থেকে বর্তমান | তথ্যবক্স",
    description:
      "প্রাচীনকাল, মধ্যযুগ ও মুক্তিযুদ্ধের গৌরবময় ইতিহাসসহ বাংলাদেশের ৬৪ জেলার ঐতিহাসিক স্থান ও প্রত্নতাত্ত্বিক নিদর্শনের বিবরণ।",
    url: CANONICAL_URL,
    siteName: "Totthobox",
    type: "website",
    locale: "bn_BD",
    images: [
      {
        url: `${SITE_URL}/og-image.png`,
        width: 1200,
        height: 630,
        alt: "বাংলাদেশের ইতিহাস — তথ্যবক্স",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "বাংলাদেশের ইতিহাস — প্রাচীনকাল থেকে বর্তমান | তথ্যবক্স",
    description:
      "প্রাচীনকাল, মধ্যযুগ ও মুক্তিযুদ্ধের গৌরবময় ইতিহাসসহ বাংলাদেশের ৬৪ জেলার ঐতিহাসিক স্থান ও প্রত্নতাত্ত্বিক নিদর্শনের বিবরণ।",
    images: [
      {
        url: `${SITE_URL}/og-image.png`,
        alt: "বাংলাদেশের ইতিহাস — তথ্যবক্স",
      },
    ],
  },
};

export default async function HistoryPage() {
  const fullData = await getInitialData();
  const allItems = Array.isArray(fullData?.data) ? fullData.data : [];
  const initialLimit = 10;
  const remainingLinks = allItems
    .slice(initialLimit)
    .filter((item) => item?.slug && item?.title);

  const initialData: HistoryPageResponse | null =
    fullData && Array.isArray(fullData.data)
      ? {
          ...fullData,
          data: fullData.data.slice(0, initialLimit),
          meta: {
            ...(fullData.meta || {}),
            current_page: 1,
            per_page: initialLimit,
            has_more:
              allItems.length > initialLimit || Boolean(fullData.meta?.has_more),
          },
        }
      : null;

  const collectionSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "বাংলাদেশের ইতিহাস — প্রাচীনকাল থেকে বর্তমান",
    description:
      "প্রাচীনকাল, মধ্যযুগ ও মুক্তিযুদ্ধের গৌরবময় ইতিহাসসহ বাংলাদেশের ৬৪ জেলার ঐতিহাসিক স্থান ও প্রত্নতাত্ত্বিক নিদর্শনের বিবরণ।",
    url: CANONICAL_URL,
    inLanguage: "bn",
    isPartOf: {
      "@type": "WebSite",
      name: "তথ্যবক্স",
      url: SITE_URL,
    },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: allItems.length,
      itemListElement: allItems.slice(0, 50).map((item, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        name: item.title,
        url: `${CANONICAL_URL}/${encodeURIComponent(item.slug)}`,
      })),
    },
  };

  return (
    <div className="mx-auto w-full min-w-0 max-w-6xl space-y-8 overflow-x-clip px-3 py-6 sm:px-4 sm:py-8">
      <BreadcrumbStructuredData
        items={[
          { name: "হোম", item: SITE_URL },
          { name: "বাংলাদেশ", item: `${SITE_URL}/bangladesh` },
          { name: "ইতিহাস", item: CANONICAL_URL },
        ]}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionSchema) }}
      />

      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400 sm:text-sm"
      >
        <Link
          href="/"
          className="hover:text-zinc-900 hover:underline dark:hover:text-zinc-100"
        >
          হোম
        </Link>
        <ChevronRight className="size-3.5 shrink-0 opacity-60" aria-hidden="true" />
        <Link
          href="/bangladesh"
          className="hover:text-zinc-900 hover:underline dark:hover:text-zinc-100"
        >
          বাংলাদেশ
        </Link>
        <ChevronRight className="size-3.5 shrink-0 opacity-60" aria-hidden="true" />
        <span
          aria-current="page"
          className="font-medium text-zinc-900 dark:text-zinc-100"
        >
          ইতিহাস
        </span>
      </nav>

      {/* Ad-free listing page for clean UX & AdSense policy safety */}
      <HistoryClient initialData={initialData} />

      {/* Editorial Section + FAQPage JSON-LD */}
      <EditorialSection article={bangladeshHistoryArticle} />

      {/* SSR Archive Links (preserves direct <a href> discovery for all detail pages) */}
      {remainingLinks.length > 0 && (
        <nav
          aria-label="বাংলাদেশের ইতিহাস আর্কাইভ সূচি"
          className="rounded-2xl border border-zinc-200/80 bg-zinc-400/5 p-4 dark:border-zinc-800/80 sm:p-5"
        >
          <h2 className="mb-3 text-sm font-bold text-zinc-900 dark:text-zinc-100">
            আরও ঐতিহাসিক স্থান ও নিবন্ধ
          </h2>
          <ul className="grid grid-cols-1 gap-x-4 gap-y-1.5 text-xs sm:grid-cols-2 sm:text-sm">
            {remainingLinks.map((item) => (
              <li key={item.slug}>
                <Link
                  href={`/bangladesh/history/${encodeURIComponent(item.slug)}`}
                  className="line-clamp-1 text-zinc-600 transition-colors hover:text-[var(--accent-ink)] hover:underline dark:text-zinc-400"
                >
                  {item.title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}

      {/* E-E-A-T Trust Footer */}
      <aside
        aria-label="তথ্য যাচাইকরণ ও নীতিমালা"
        className="space-y-3 rounded-2xl border border-zinc-200/80 bg-zinc-400/5 p-5 dark:border-zinc-800/80"
      >
        <h2 className="flex items-center gap-2 text-base font-bold text-zinc-900 dark:text-zinc-100">
          <ShieldCheck
            className="size-5 shrink-0 text-[var(--accent-ink)]"
            aria-hidden="true"
          />
          <span>সম্পাদকীয় স্বচ্ছতা ও সংশোধন তথ্য</span>
        </h2>
        <p className="text-sm leading-[1.75] text-zinc-600 dark:text-zinc-400">
          ইতিহাস বিভাগের তথ্যসমূহ{" "}
          <strong className="font-semibold text-zinc-900 dark:text-zinc-100">
            তথ্য প্রদানকারীগণ
          </strong>{" "}
          ও সম্পাদকীয় দলের মাধ্যমে ঐতিহাসিক দলিল, বাংলাপিডিয়া ও জাতীয়
          আর্কাইভস থেকে যাচাই করা হয়।
        </p>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-zinc-200/70 pt-3 text-xs font-medium text-zinc-600 dark:border-zinc-800/70 dark:text-zinc-400 sm:text-sm">
          <Link href="/authors" className="text-[var(--accent-ink)] hover:underline">
            তথ্য প্রদানকারীগণ ও লেখকবৃন্দ
          </Link>
          <Link href="/about-us" className="hover:text-[var(--accent-ink)] hover:underline">
            আমাদের সম্পর্কে
          </Link>
          <Link href="/contact-us" className="hover:text-[var(--accent-ink)] hover:underline">
            যোগাযোগ ও সংশোধন
          </Link>
          <Link href="/privacy-policy" className="hover:text-[var(--accent-ink)] hover:underline">
            গোপনীয়তা নীতি
          </Link>
        </div>
      </aside>
    </div>
  );
}
