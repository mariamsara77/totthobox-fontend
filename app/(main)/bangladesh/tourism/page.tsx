import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, ShieldCheck } from "lucide-react";
import TourismClient, { type TourismPageResponse } from "./TourismClient";
import EditorialSection from "@/components/EditorialSection";
import BreadcrumbStructuredData from "@/components/seo/BreadcrumbStructuredData";
import { bangladeshTourismArticle } from "@/lib/content/sections/bangladesh-tourism";

export const revalidate = 1800;

const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL || "https://admin.totthobox.com";
const SITE_URL = "https://totthobox.com";
const CANONICAL_URL = `${SITE_URL}/bangladesh/tourism`;

export const metadata: Metadata = {
  title: "বাংলাদেশের পর্যটন কেন্দ্র ও ভ্রমণ গাইড",
  description:
    "বাংলাদেশের ৬৪ জেলার সেরা পর্যটন কেন্দ্র, ঐতিহাসিক স্থান, প্রাকৃতিক সৌন্দর্য ও ভ্রমণ গাইড। বিভাগ, জেলা ও ধরন অনুযায়ী খুঁজুন তথ্যবক্সে।",
  alternates: {
    canonical: CANONICAL_URL,
    languages: {
      "bn-BD": CANONICAL_URL,
      "x-default": CANONICAL_URL,
    },
  },
  openGraph: {
    title: "বাংলাদেশের পর্যটন কেন্দ্র ও ভ্রমণ গাইড | তথ্যবক্স",
    description:
      "বাংলাদেশের ৬৪ জেলার সেরা পর্যটন কেন্দ্র, ঐতিহাসিক স্থান ও প্রাকৃতিক সৌন্দর্যের বিস্তারিত ভ্রমণ গাইড।",
    url: CANONICAL_URL,
    siteName: "Totthobox",
    type: "website",
    locale: "bn_BD",
    images: [
      {
        url: `${SITE_URL}/og-image.png`,
        width: 1200,
        height: 630,
        alt: "বাংলাদেশের পর্যটন কেন্দ্র — তথ্যবক্স",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "বাংলাদেশের পর্যটন কেন্দ্র ও ভ্রমণ গাইড | তথ্যবক্স",
    description:
      "বাংলাদেশের ৬৪ জেলার সেরা পর্যটন কেন্দ্র, ঐতিহাসিক স্থান ও প্রাকৃতিক সৌন্দর্যের বিস্তারিত ভ্রমণ গাইড।",
    images: [
      {
        url: `${SITE_URL}/og-image.png`,
        alt: "বাংলাদেশের পর্যটন কেন্দ্র — তথ্যবক্স",
      },
    ],
  },
};

const EMPTY_TOURISM: TourismPageResponse = {
  data: [],
  meta: { current_page: 1, per_page: 12, total: 0, last_page: 1, has_more: false },
};

async function getInitialTourism(): Promise<TourismPageResponse> {
  try {
    // Keep each cached response strictly under Next.js's 2 MB Data Cache limit
    // (per_page=20 is ~1.06 MB vs. ~2.89 MB at per_page=60) while still rendering
    // SSR links for every tourism record.
    const perPage = 20;
    const maxPages = 5;
    const firstRes = await fetch(
      `${API_BASE}/api/tourism-bd?page=1&per_page=${perPage}`,
      { next: { revalidate: 1800, tags: ["tourism-list"] } },
    );
    if (!firstRes.ok) return EMPTY_TOURISM;
    const firstJson = (await firstRes.json()) as TourismPageResponse;
    const items = Array.isArray(firstJson?.data) ? [...firstJson.data] : [];
    const lastPage = Math.min(firstJson.meta?.last_page ?? 1, maxPages);

    if (lastPage > 1) {
      const rest = await Promise.all(
        Array.from({ length: lastPage - 1 }, (_, i) => i + 2).map(async (page) => {
          const res = await fetch(
            `${API_BASE}/api/tourism-bd?page=${page}&per_page=${perPage}`,
            { next: { revalidate: 1800, tags: ["tourism-list"] } },
          );
          if (!res.ok) return [] as TourismPageResponse["data"];
          const json = (await res.json()) as TourismPageResponse;
          return Array.isArray(json?.data) ? json.data : [];
        }),
      );
      for (const batch of rest) {
        items.push(...batch);
      }
    }

    const seen = new Set<string>();
    const deduped = items.filter((item) => {
      if (!item?.slug || seen.has(item.slug)) return false;
      seen.add(item.slug);
      return true;
    });

    return {
      data: deduped,
      meta: {
        ...(firstJson.meta || {}),
        current_page: 1,
        per_page: perPage,
        total: firstJson.meta?.total ?? deduped.length,
        has_more: Boolean(firstJson.meta?.has_more) || deduped.length > 12,
      },
    };
  } catch (e) {
    console.error("[tourism] Failed to load initial data:", e);
    return EMPTY_TOURISM;
  }
}

export default async function TourismPage() {
  const fullData = await getInitialTourism();
  const allItems = Array.isArray(fullData?.data) ? fullData.data : [];
  const initialLimit = 12;
  const remainingLinks = allItems
    .slice(initialLimit)
    .filter((item) => item?.slug && item?.title);

  const initialData: TourismPageResponse = {
    data: allItems.slice(0, initialLimit),
    meta: {
      ...(fullData.meta || {}),
      current_page: 1,
      per_page: initialLimit,
      has_more: allItems.length > initialLimit || Boolean(fullData.meta?.has_more),
    },
  };

  const collectionSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "বাংলাদেশের পর্যটন কেন্দ্র ও ভ্রমণ গাইড",
    description:
      "বাংলাদেশের ৬৪ জেলার সেরা পর্যটন কেন্দ্র, ঐতিহাসিক স্থান, প্রাকৃতিক সৌন্দর্য ও ভ্রমণ গাইড।",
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
          { name: "পর্যটন", item: CANONICAL_URL },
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
          পর্যটন
        </span>
      </nav>

      <TourismClient initialData={initialData} />

      {/* Lightweight SSR archive links so deeper tourism pages are never orphaned */}
      {remainingLinks.length > 0 && (
        <nav
          aria-label="বাংলাদেশের পর্যটন আর্কাইভ সূচি"
          className="rounded-2xl border border-zinc-200/80 bg-zinc-400/5 p-4 dark:border-zinc-800/80 sm:p-5"
        >
          <h2 className="mb-3 text-sm font-bold text-zinc-900 dark:text-zinc-100">
            আরও দর্শনীয় স্থান ও পর্যটন কেন্দ্র
          </h2>
          <ul className="grid grid-cols-1 gap-x-4 gap-y-1.5 text-xs sm:grid-cols-2 sm:text-sm">
            {remainingLinks.map((item) => (
              <li key={item.slug}>
                <Link
                  href={`/bangladesh/tourism/${encodeURIComponent(item.slug)}`}
                  className="line-clamp-1 text-zinc-600 transition-colors hover:text-[var(--accent-ink)] hover:underline dark:text-zinc-400"
                >
                  {item.title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}

      {/* Editorial Section + FAQPage JSON-LD */}
      <EditorialSection article={bangladeshTourismArticle} />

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
          পর্যটন কেন্দ্রের তথ্যসমূহ{" "}
          <strong className="font-semibold text-zinc-900 dark:text-zinc-100">
            তথ্য প্রদানকারীগণ
          </strong>{" "}
          ও সম্পাদকীয় দলের মাধ্যমে বাংলাদেশ পর্যটন করপোরেশন ও জাতীয় তথ্য
          বাতায়ন থেকে যাচাই করা হয়।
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
