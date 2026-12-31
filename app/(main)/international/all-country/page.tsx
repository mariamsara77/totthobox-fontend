import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, Globe, ShieldCheck } from "lucide-react";

import { CountryGrid } from "@/components/international/CountryGrid";
import ToolStructuredData from "@/components/seo/ToolStructuredData";
import BreadcrumbStructuredData from "@/components/seo/BreadcrumbStructuredData";
import EditorialSection from "@/components/EditorialSection";
import AdSlot from "@/components/AdSlot";
import { internationalAllCountryArticle } from "@/lib/content/sections/international-all-country";
import { countWords } from "@/lib/seo/word-count";
import {
  getAllCountries,
  getCountryPage,
  getCountryRegions,
  getCountryStats,
  type CountrySort,
} from "@/lib/international/countries";

export const revalidate = 2592000;
export const dynamicParams = true;

type SearchParams = {
  search?: string;
  regionFilter?: string;
  sortBy?: string;
  page?: string;
};

const SITE_URL = "https://totthobox.com";
const SITE_NAME = "Totthobox";
const CANONICAL_BASE = `${SITE_URL}/international/all-country`;
const PER_PAGE = 24;

const SORT_VALUES: CountrySort[] = [
  "name",
  "population_desc",
  "population_asc",
  "area_desc",
  "area_asc",
];

function getSafeSort(value?: string): CountrySort {
  return SORT_VALUES.includes(value as CountrySort)
    ? (value as CountrySort)
    : "name";
}

function getSafePage(value?: string): number {
  const page = Number(value ?? "1");
  if (!Number.isFinite(page) || page < 1) return 1;
  return Math.floor(page);
}

const EDITORIAL_WORD_COUNT = countWords(
  [
    internationalAllCountryArticle.title,
    ...internationalAllCountryArticle.introduction,
    ...internationalAllCountryArticle.sections.flatMap((s) => [
      s.heading,
      ...s.paragraphs,
      ...(s.bullets ?? []),
    ]),
    ...(internationalAllCountryArticle.faqs ?? []).flatMap((f) => [
      f.question,
      f.answer,
    ]),
  ].join(" "),
);

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}): Promise<Metadata> {
  const params = await searchParams;
  const search = (params.search ?? "").trim();
  const region = (params.regionFilter ?? "").trim();
  const sort = getSafeSort(params.sortBy);
  const page = getSafePage(params.page);

  if (search) {
    return {
      title: `"${search.slice(0, 35)}" — দেশের তথ্য`,
      description: `"${search}" সম্পর্কিত দেশের রাজধানী, জনসংখ্যা, আয়তন ও আন্তর্জাতিক কোডসহ প্রামাণ্য তথ্য জানুন তথ্যবক্সে।`,
      robots: { index: false, follow: true },
      alternates: {
        canonical: CANONICAL_BASE,
        languages: { "bn-BD": CANONICAL_BASE, "x-default": CANONICAL_BASE },
      },
    };
  }

  if (region || sort !== "name" || page > 1) {
    return {
      title: region
        ? `${region} অঞ্চলের দেশসমূহ — রাজধানী ও তথ্য`
        : page > 1
          ? `বিশ্বের সকল দেশের তালিকা — পৃষ্ঠা ${page}`
          : "বাছাই করা দেশের তালিকা",
      description: region
        ? `${region} অঞ্চলের দেশগুলোর রাজধানী, জনসংখ্যা, আয়তন ও আন্তর্জাতিক কোডসহ বিস্তারিত তথ্য দেখুন তথ্যবক্সে।`
        : "পৃথিবীর বিভিন্ন দেশের রাজধানী, জনসংখ্যা, আয়তন, ভাষা ও আন্তর্জাতিক কোডসহ গুরুত্বপূর্ণ সাধারণ জ্ঞান — তথ্যবক্স।",
      robots: { index: page > 1 ? true : false, follow: true },
      alternates: {
        canonical: CANONICAL_BASE,
        languages: { "bn-BD": CANONICAL_BASE, "x-default": CANONICAL_BASE },
      },
    };
  }

  const title = "বিশ্বের সকল দেশের তালিকা, রাজধানী ও সাধারণ জ্ঞান";
  const description =
    "বিশ্বের ২৫০টির বেশি দেশ ও অঞ্চলের রাজধানী, জনসংখ্যা, আয়তন, ভাষা, পতাকা ও আন্তর্জাতিক কোডসহ সম্পূর্ণ বাংলা বিশ্বকোষ ও মহাদেশভিত্তিক গাইড।";

  return {
    title,
    description,
    robots: { index: true, follow: true },
    alternates: {
      canonical: CANONICAL_BASE,
      languages: {
        "bn-BD": CANONICAL_BASE,
        "x-default": CANONICAL_BASE,
      },
    },
    openGraph: {
      title: `${title} | তথ্যবক্স`,
      description,
      url: CANONICAL_BASE,
      siteName: SITE_NAME,
      locale: "bn_BD",
      type: "website",
      images: [
        {
          url: `${SITE_URL}/og-image.png`,
          width: 1200,
          height: 630,
          alt: "Totthobox — বিশ্বের সকল দেশ",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | তথ্যবক্স`,
      description,
      images: [{ url: `${SITE_URL}/og-image.png`, alt: "বিশ্বের সকল দেশ — তথ্যবক্স" }],
    },
  };
}

export default async function InternationalAllCountryPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const search = (params.search ?? "").trim();
  const region = (params.regionFilter ?? "").trim();
  const sort = getSafeSort(params.sortBy);
  const page = getSafePage(params.page);

  const [pageResult, allCountries] = await Promise.all([
    getCountryPage({
      search,
      region,
      sort,
      page,
      perPage: PER_PAGE,
    }),
    getAllCountries(),
  ]);

  const stats = getCountryStats(allCountries);
  const regions = getCountryRegions(allCountries);

  const isCleanFirstPage = !search && !region && sort === "name" && page === 1;

  let heading = "বিশ্বের সকল দেশের তালিকা";
  let subtitle =
    "পৃথিবীর বিভিন্ন দেশের রাজধানী, জনসংখ্যা, আয়তন, আন্তর্জাতিক কোড ও মহাদেশীয় অবস্থান এক জায়গায়।";

  if (search) {
    heading = `"${search}" খোঁজার ফলাফল`;
    subtitle =
      "আপনার অনুসন্ধানের সঙ্গে মিল থাকা দেশগুলোর তথ্য নিচে দেখানো হয়েছে।";
  } else if (region) {
    heading = `${region} অঞ্চলের দেশসমূহ`;
    subtitle =
      "এই অঞ্চলের দেশগুলোর রাজধানী, জনসংখ্যা, আয়তন ও আন্তর্জাতিক তথ্য দেখুন।";
  } else if (page > 1) {
    heading = `পৃথিবীর দেশসমূহ — পৃষ্ঠা ${page}`;
    subtitle =
      "দেশের তালিকার পরবর্তী অংশ থেকে রাজধানী, জনসংখ্যা, আয়তন ও আন্তর্জাতিক তথ্য দেখুন।";
  }

  const collectionSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "বিশ্বের সকল দেশের তালিকা, রাজধানী ও সাধারণ জ্ঞান",
    description:
      "বিশ্বের ২৫০টির বেশি দেশ ও অঞ্চলের রাজধানী, জনসংখ্যা, আয়তন, ভাষা ও আন্তর্জাতিক কোডসহ সম্পূর্ণ বাংলা বিশ্বকোষ।",
    url: CANONICAL_BASE,
    inLanguage: "bn",
    isPartOf: {
      "@type": "WebSite",
      name: "তথ্যবক্স",
      url: SITE_URL,
    },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: allCountries.length,
      itemListElement: allCountries.slice(0, 60).map((c, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        name: c.name_bengali || c.name,
        url: `${SITE_URL}/international/country/${encodeURIComponent(c.slug)}`,
      })),
    },
  };

  return (
    <>
      <BreadcrumbStructuredData
        items={[
          { name: "হোম", item: SITE_URL },
          { name: "আন্তর্জাতিক", item: `${SITE_URL}/international/all-country` },
          { name: "বিশ্বের সকল দেশ", item: CANONICAL_BASE },
        ]}
      />
      <ToolStructuredData
        name="বিশ্বের সকল দেশের তালিকা ও তথ্য ডিরেক্টরি"
        description="পৃথিবীর বিভিন্ন দেশের রাজধানী, জনসংখ্যা, আয়তন, ভাষা, মুদ্রা ও আন্তর্জাতিক কোডের সম্পূর্ণ এনসাইক্লোপিডিয়া।"
        url={CANONICAL_BASE}
        applicationCategory="ReferenceApplication"
        featureList={[
          "বিশ্বের ২৫০+ দেশের বিস্তারিত প্রোফাইল",
          "রাজধানী, জনসংখ্যা ও ভৌগোলিক আয়তন ফিল্টার",
          "অঞ্চলভিত্তিক মহাদেশীয় বিভাজন",
          "জাতীয় পতাকা ও ডায়ালিং কোড রেফারেন্স",
        ]}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionSchema) }}
      />

      <div className="mx-auto w-full min-w-0 max-w-6xl space-y-8 overflow-x-clip px-4 py-6 sm:px-6 sm:py-8">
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
            href="/international/all-country"
            className="hover:text-zinc-900 hover:underline dark:hover:text-zinc-100"
          >
            আন্তর্জাতিক
          </Link>
          <ChevronRight className="size-3.5 shrink-0 opacity-60" aria-hidden="true" />
          <span
            aria-current="page"
            className="font-medium text-zinc-900 dark:text-zinc-100"
          >
            বিশ্বের সকল দেশ
          </span>
        </nav>

        {/* Header */}
        <header className="space-y-3 rounded-2xl border border-zinc-200/80 bg-zinc-400/5 p-5 dark:border-zinc-800/80 sm:p-6">
          <p className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs font-medium text-[var(--accent-ink)]">
            <Globe className="size-3.5" aria-hidden="true" />
            <span>আন্তর্জাতিক বিশ্বকোষ</span>
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 sm:text-3xl lg:text-4xl">
            {heading}
          </h1>
          <p className="max-w-3xl text-sm leading-[1.75] text-zinc-600 dark:text-zinc-400 sm:text-base">
            {subtitle}
          </p>
          <div className="flex flex-wrap gap-2 pt-1 text-xs">
            <Link
              href="/international/calling-codes"
              className="rounded-full border border-zinc-200 bg-zinc-400/5 px-3 py-1 font-medium text-zinc-700 hover:border-zinc-400 dark:border-zinc-700 dark:text-zinc-300"
            >
              আন্তর্জাতিক কলিং কোড
            </Link>
            <Link
              href="/international/world-clock"
              className="rounded-full border border-zinc-200 bg-zinc-400/5 px-3 py-1 font-medium text-zinc-700 hover:border-zinc-400 dark:border-zinc-700 dark:text-zinc-300"
            >
              ওয়ার্ল্ড ক্লক
            </Link>
            <Link
              href="/international/crypto-forex"
              className="rounded-full border border-zinc-200 bg-zinc-400/5 px-3 py-1 font-medium text-zinc-700 hover:border-zinc-400 dark:border-zinc-700 dark:text-zinc-300"
            >
              ক্রিপ্টো ও ফরেক্স
            </Link>
          </div>
        </header>

        <CountryGrid
          initialCountries={pageResult.countries}
          initialPage={pageResult.page}
          initialTotal={pageResult.total}
          initialTotalPages={pageResult.totalPages}
          initialHasMore={pageResult.hasMore}
          stats={stats}
          regions={regions}
          initialSearch={search}
          initialRegion={region}
          initialSort={sort}
        />

        {isCleanFirstPage && (
          <>
            <AdSlot
              pageType="guide"
              contentWords={EDITORIAL_WORD_COUNT}
              slotId={process.env.NEXT_PUBLIC_ADSENSE_SLOT_ARTICLE}
              placement="after-introduction"
            />

            {/* Rich Editorial Guide + FAQPage JSON-LD */}
            <EditorialSection article={internationalAllCountryArticle} />

            {/* Full SSR Country Directory Index — keeps all ~250 country pages internally linked */}
            <nav
              aria-label="বিশ্বের সকল দেশের সূচিপত্র"
              className="space-y-3 rounded-2xl border border-zinc-200/80 bg-zinc-400/5 p-5 dark:border-zinc-800/80"
            >
              <h2 className="text-base font-bold text-zinc-900 dark:text-zinc-100">
                দেশভিত্তিক দ্রুত সূচিপত্র ({allCountries.length})
              </h2>
              <ul className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                {allCountries.map((country) => (
                  <li key={country.slug}>
                    <Link
                      href={`/international/country/${encodeURIComponent(country.slug)}`}
                      className="line-clamp-1 text-zinc-600 transition-colors hover:text-[var(--accent-ink)] hover:underline dark:text-zinc-400"
                    >
                      {country.name_bengali || country.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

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
                দেশভিত্তিক তথ্যসমূহ{" "}
                <strong className="font-semibold text-zinc-900 dark:text-zinc-100">
                  তথ্য প্রদানকারীগণ
                </strong>{" "}
                ও সম্পাদকীয় দলের মাধ্যমে আন্তর্জাতিক ওপেন ডেটাসেট থেকে যাচাই
                ও হালনাগাদ করা হয়।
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
          </>
        )}
      </div>
    </>
  );
}
