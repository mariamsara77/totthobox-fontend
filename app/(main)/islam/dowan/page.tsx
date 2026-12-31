import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, ShieldCheck } from "lucide-react";
import DowaClient from "./dowaClient";
import EditorialSection from "@/components/EditorialSection";
import Disclaimer from "@/components/Disclaimer";
import BreadcrumbStructuredData from "@/components/seo/BreadcrumbStructuredData";
import { islamDowanArticle } from "@/lib/content/sections/islam-dowan";
import { fetchApi } from "@/lib/api/fetcher";
import { CACHE_TAGS } from "@/lib/cache-config";

export const revalidate = 1800;

const SITE_URL = "https://totthobox.com";
const CANONICAL_URL = `${SITE_URL}/islam/dowan`;

interface DowanListItem {
  id?: number;
  slug?: string;
  bangla_name?: string;
  title?: string;
}

interface DowanApiResponse {
  success?: boolean;
  data?: {
    items?: DowanListItem[];
    has_more?: boolean;
  } | DowanListItem[];
}

export const metadata: Metadata = {
  title: "দোয়া সংগ্রহ: দৈনন্দিন প্রয়োজনীয় দোয়া ও আমল",
  description:
    "দৈনন্দিন জীবনের প্রয়োজনীয় মাসনুন দোয়া, জিকির ও আমলসমূহের আরবি পাঠ, বাংলা উচ্চারণ, অর্থ ও ফজিলতসহ সম্পূর্ণ নির্ভরযোগ্য সংগ্রহ।",
  alternates: {
    canonical: CANONICAL_URL,
    languages: {
      "bn-BD": CANONICAL_URL,
      "x-default": CANONICAL_URL,
    },
  },
  openGraph: {
    title: "দোয়া সংগ্রহ: দৈনন্দিন প্রয়োজনীয় দোয়া ও আমল | তথ্যবক্স",
    description:
      "ঘুমানো, খাওয়া, সফর, বিপদ-আপদসহ বিভিন্ন পরিস্থিতির মাসনুন দোয়া ও আমল এক জায়গায়।",
    url: CANONICAL_URL,
    siteName: "Totthobox",
    type: "website",
    locale: "bn_BD",
    images: [
      {
        url: `${SITE_URL}/og-image.png`,
        width: 1200,
        height: 630,
        alt: "দোয়া সংগ্রহ — তথ্যবক্স",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "দোয়া সংগ্রহ | তথ্যবক্স",
    description: "দৈনন্দিন জীবনের প্রয়োজনীয় মাসনুন দোয়া ও আমল।",
    images: [{ url: `${SITE_URL}/og-image.png`, alt: "দোয়া সংগ্রহ — তথ্যবক্স" }],
  },
};

async function getInitialData(): Promise<DowanApiResponse | null> {
  try {
    return await fetchApi<DowanApiResponse>("/api/islam/dowan?page=1&per_page=50", {
      revalidate: 1800,
      tags: [CACHE_TAGS.ISLAM_DOWAN],
    });
  } catch {
    return null;
  }
}

export default async function DowaPage() {
  const initialData = await getInitialData();
  const rawList: DowanListItem[] = Array.isArray(initialData?.data)
    ? initialData.data
    : Array.isArray(initialData?.data?.items)
      ? initialData.data.items
      : [];
  const validItems = rawList.filter(
    (item): item is DowanListItem & { slug: string } =>
      Boolean(item?.slug && (item.bangla_name || item.title)),
  );

  const collectionSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "দোয়া সংগ্রহ: দৈনন্দিন প্রয়োজনীয় দোয়া ও আমল",
    description:
      "দৈনন্দিন জীবনের প্রয়োজনীয় মাসনুন দোয়া, জিকির ও আমলসমূহের সম্পূর্ণ বাংলা তালিকা।",
    url: CANONICAL_URL,
    inLanguage: "bn",
    isPartOf: {
      "@type": "WebSite",
      name: "তথ্যবক্স",
      url: SITE_URL,
    },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: validItems.length,
      itemListElement: validItems.slice(0, 50).map((item, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        name: item.bangla_name || item.title || item.slug,
        url: `${CANONICAL_URL}/${encodeURIComponent(item.slug)}`,
      })),
    },
  };

  return (
    <div className="mx-auto w-full min-w-0 max-w-6xl space-y-8 overflow-x-clip px-3 py-6 sm:px-4 sm:py-8">
      <BreadcrumbStructuredData
        items={[
          { name: "হোম", item: SITE_URL },
          { name: "ইসলাম", item: `${SITE_URL}/islam/basic` },
          { name: "দোয়া ও আমল", item: CANONICAL_URL },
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
          href="/islam/basic"
          className="hover:text-zinc-900 hover:underline dark:hover:text-zinc-100"
        >
          ইসলাম
        </Link>
        <ChevronRight className="size-3.5 shrink-0 opacity-60" aria-hidden="true" />
        <span
          aria-current="page"
          className="font-medium text-zinc-900 dark:text-zinc-100"
        >
          দোয়া ও আমল
        </span>
      </nav>

      <DowaClient initialData={initialData} />

      {/* SSR Quick Index — keeps all loaded detail pages directly crawlable */}
      {validItems.length > 0 && (
        <nav
          aria-label="দোয়া ও আমল সূচিপত্র"
          className="rounded-2xl border border-zinc-200/80 bg-zinc-400/5 p-4 dark:border-zinc-800/80 sm:p-5"
        >
          <h2 className="mb-3 text-sm font-bold text-zinc-900 dark:text-zinc-100">
            দোয়া ও আমলের তালিকা ({validItems.length})
          </h2>
          <ul className="grid grid-cols-1 gap-x-4 gap-y-1.5 text-xs sm:grid-cols-2 lg:grid-cols-3 sm:text-sm">
            {validItems.map((item) => (
              <li key={item.slug}>
                <Link
                  href={`/islam/dowan/${encodeURIComponent(item.slug)}`}
                  className="line-clamp-1 text-zinc-600 transition-colors hover:text-[var(--accent-ink)] hover:underline dark:text-zinc-400"
                >
                  {item.bangla_name || item.title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}

      <Disclaimer type="islamic" />
      <EditorialSection article={islamDowanArticle} />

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
          এই বিভাগের দোয়া ও আমলসমূহ{" "}
          <strong className="font-semibold text-zinc-900 dark:text-zinc-100">
            তথ্য প্রদানকারীগণ
          </strong>{" "}
          ও সম্পাদকীয় দলের মাধ্যমে পবিত্র কুরআন, সিহাহ সিত্তাহ এবং ইসলামিক
          ফাউন্ডেশন বাংলাদেশের প্রকাশনা থেকে যাচাই করা হয়।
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
          <Link href="/disclaimer" className="hover:text-[var(--accent-ink)] hover:underline">
            দাবিত্যাগ
          </Link>
          <Link href="/privacy-policy" className="hover:text-[var(--accent-ink)] hover:underline">
            গোপনীয়তা নীতি
          </Link>
        </div>
      </aside>
    </div>
  );
}
