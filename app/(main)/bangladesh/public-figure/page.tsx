import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  ChevronDown,
  ChevronRight,
  HelpCircle,
  Layers,
  ShieldCheck,
  Users,
} from "lucide-react";
import PeopleClient from "./PeopleClient";
import BreadcrumbStructuredData from "@/components/seo/BreadcrumbStructuredData";
import {
  publicFigureCategoryContexts,
  publicFigureFaqs,
  publicFigureIntroParagraphs,
  publicFigureRelatedLinks,
} from "@/lib/content/sections/bangladesh-public-figure";
import type { PersonProfileItem } from "@/components/PersonProfileCard";
import {
  buildAlternates,
  stripHtmlToText,
  truncateAtWordBoundary,
} from "@/lib/seo/metadata-helpers";
import { formatBanglaDate } from "@/components/creators/ContributorsSection";

const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL || "https://admin.totthobox.com";
const SITE_URL = "https://totthobox.com";
const CANONICAL_URL = `${SITE_URL}/bangladesh/public-figure`;

interface PeopleApiResponse {
  data?: PersonProfileItem[];
  meta?: {
    has_more?: boolean;
    total?: number;
  };
}

interface PersonDetailApiResponse {
  data?: {
    bio?: string | null;
    date_of_birth?: string | null;
    date_of_death?: string | null;
    updated_at?: string | null;
    created_at?: string | null;
    current_role?: { title?: string | null; from_year?: string | null } | null;
    histories?: Array<{
      title?: string | null;
      from_year?: string | null;
      to_year?: string | null;
      is_current?: boolean;
    }>;
  };
}

function extractYear(value?: string | null): string | null {
  if (!value) return null;
  const match = value.match(/\d{4}/);
  return match ? match[0] : value.trim() || null;
}

function buildSummaryExcerpt(bioHtml?: string | null): string | null {
  const plain = stripHtmlToText(bioHtml || "");
  if (!plain) return null;
  // Clean markdown-like headings or repeated separators if any
  const cleaned = plain.replace(/\s+/g, " ").trim();
  if (cleaned.length <= 135) return cleaned;
  return `${truncateAtWordBoundary(cleaned, 130)}…`;
}

async function fetchPersonDetail(
  slug: string,
): Promise<PersonDetailApiResponse["data"] | null> {
  try {
    const res = await fetch(
      `${API_BASE}/api/people/${encodeURIComponent(slug)}`,
      {
        next: { revalidate: 3600, tags: ["people-list", `public-figure:${slug}`] },
      },
    );
    if (!res.ok) return null;
    const json: PersonDetailApiResponse = await res.json();
    return json.data ?? null;
  } catch {
    return null;
  }
}

async function getAllProfiles(): Promise<{
  profiles: PersonProfileItem[];
  loadError: boolean;
  latestUpdatedAt: string | null;
}> {
  const all: PersonProfileItem[] = [];
  const maxPages = 10;
  let loadError = false;

  try {
    for (let page = 1; page <= maxPages; page++) {
      const response = await fetch(
        `${API_BASE}/api/people?page=${page}&per_page=100`,
        { next: { revalidate: 1800, tags: ["people-list"] } },
      );
      if (!response.ok) {
        if (page === 1) loadError = true;
        break;
      }
      const json: PeopleApiResponse = await response.json();
      const batch = Array.isArray(json.data) ? json.data : [];
      all.push(...batch);
      if (!json.meta?.has_more || batch.length === 0) break;
    }
  } catch (e) {
    console.error("[public-figure] Failed to load profiles:", e);
    if (all.length === 0) loadError = true;
  }

  // Enrich listing cards with real bio excerpts, role & era from detail endpoint
  // (bounded to first 40 profiles in batches of 6 to stay fast and gentle on the API)
  const enrichTargets = all.slice(0, 40);
  const detailsMap = new Map<string, PersonDetailApiResponse["data"]>();
  const batchSize = 6;

  for (let i = 0; i < enrichTargets.length; i += batchSize) {
    const chunk = enrichTargets.slice(i, i + batchSize);
    const results = await Promise.all(
      chunk.map(async (person) => {
        const detail = await fetchPersonDetail(person.slug);
        return [person.slug, detail] as const;
      }),
    );
    for (const [slug, detail] of results) {
      if (detail) detailsMap.set(slug, detail);
    }
  }

  let latestUpdatedMs = 0;
  let latestUpdatedAt: string | null = null;

  const enriched = all.map((person) => {
    const detail = detailsMap.get(person.slug);
    const updatedAt = detail?.updated_at || person.updated_at || null;
    if (updatedAt) {
      const ms = new Date(updatedAt).getTime();
      if (!Number.isNaN(ms) && ms > latestUpdatedMs) {
        latestUpdatedMs = ms;
        latestUpdatedAt = updatedAt;
      }
    }

    const cleanCategories = (person.categories ?? [])
      .map((cat) => ({ ...cat, name: cat.name.trim() }))
      .filter((cat) => cat.name.length > 0);

    const roleFromDetail = detail?.current_role?.title?.trim() || null;
    const roleFromHistory =
      detail?.histories?.find((h) => h.is_current)?.title?.trim() ||
      detail?.histories?.[0]?.title?.trim() ||
      null;
    const currentRole =
      person.current_role?.trim() || roleFromDetail || roleFromHistory || null;

    const birthYear = extractYear(detail?.date_of_birth);
    const deathYear = extractYear(detail?.date_of_death);
    const historyFrom = detail?.histories?.[0]?.from_year?.trim() || null;
    const historyTo = detail?.histories?.[0]?.to_year?.trim() || null;
    const activeEra =
      !birthYear && !deathYear && historyFrom
        ? historyTo
          ? `${historyFrom} – ${historyTo}`
          : historyFrom
        : null;

    return {
      ...person,
      name: person.name.trim(),
      categories: cleanCategories,
      current_role: currentRole,
      role_from_year:
        person.role_from_year || detail?.current_role?.from_year || null,
      summary: buildSummaryExcerpt(detail?.bio) || person.summary || null,
      birth_year: birthYear || person.birth_year || null,
      death_year: deathYear || person.death_year || null,
      active_era: activeEra || person.active_era || null,
      updated_at: updatedAt,
    };
  });

  return {
    profiles: enriched,
    loadError,
    latestUpdatedAt,
  };
}

export const revalidate = 1800;

export const metadata: Metadata = {
  title: "বাংলাদেশের বিশিষ্ট ব্যক্তিবর্গ ও জীবনী",
  description:
    "বাংলাদেশের বিশিষ্ট কবি, সাহিত্যিক, বিজ্ঞানী, শিল্পী, সমাজসংস্কারক ও প্রযুক্তি উদ্যোক্তাদের প্রামাণ্য জীবনী ও ক্যাটাগরিভিত্তিক প্রোফাইল ডিরেক্টরি।",
  alternates: buildAlternates("/bangladesh/public-figure"),
  openGraph: {
    title:
      "বাংলাদেশের বিশিষ্ট ব্যক্তিবর্গ: জীবনী ও প্রোফাইল ডিরেক্টরি | তথ্যবক্স",
    description:
      "বাংলাদেশের বিশিষ্ট কবি, সাহিত্যিক, বিজ্ঞানী, শিল্পী, সমাজসংস্কারক ও প্রযুক্তি উদ্যোক্তাদের প্রামাণ্য জীবনী ও কর্মজীবন।",
    url: CANONICAL_URL,
    siteName: "Totthobox",
    type: "website",
    locale: "bn_BD",
    images: [
      {
        url: `${SITE_URL}/og-image.png`,
        width: 1200,
        height: 630,
        alt: "বাংলাদেশের বিশিষ্ট ব্যক্তিবর্গ — তথ্যবক্স",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title:
      "বাংলাদেশের বিশিষ্ট ব্যক্তিবর্গ: জীবনী ও প্রোফাইল ডিরেক্টরি | তথ্যবক্স",
    description:
      "বাংলাদেশের বিশিষ্ট কবি, সাহিত্যিক, বিজ্ঞানী, শিল্পী, সমাজসংস্কারক ও প্রযুক্তি উদ্যোক্তাদের প্রামাণ্য জীবনী ও কর্মজীবন।",
    images: [
      {
        url: `${SITE_URL}/og-image.png`,
        alt: "বাংলাদেশের বিশিষ্ট ব্যক্তিবর্গ — তথ্যবক্স",
      },
    ],
  },
};

export default async function PublicFigurePage() {
  const { profiles, loadError, latestUpdatedAt } = await getAllProfiles();
  const formattedLastUpdated = formatBanglaDate(latestUpdatedAt);

  // Build dynamic category counts for the Context Overview section
  const categoryOverview = publicFigureCategoryContexts.map((ctx) => {
    const matchedIds = new Set<number>();
    for (const person of profiles) {
      const catNames = (person.categories ?? []).map((c) =>
        c.name.toLowerCase(),
      );
      const hasMatch = catNames.some((name) =>
        ctx.matchKeywords.some((kw) => name.includes(kw.toLowerCase())),
      );
      if (hasMatch) matchedIds.add(person.id);
    }
    return {
      ...ctx,
      count: matchedIds.size,
    };
  });

  const collectionPageSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "বাংলাদেশের বিশিষ্ট ব্যক্তিবর্গ: জীবনী ও প্রোফাইল ডিরেক্টরি",
    description:
      "বাংলাদেশের ইতিহাস, সাহিত্য, বিজ্ঞান, সংগীত, সমাজ সংস্কার ও প্রযুক্তি ক্ষেত্রে অবদান রাখা বিশিষ্ট ব্যক্তিবর্গের প্রামাণ্য জীবনী আর্কাইভ।",
    url: CANONICAL_URL,
    inLanguage: "bn",
    ...(latestUpdatedAt ? { dateModified: latestUpdatedAt } : {}),
    isPartOf: {
      "@type": "WebSite",
      name: "তথ্যবক্স",
      url: SITE_URL,
    },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: profiles.length,
      itemListElement: profiles.map((person, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: person.name,
        url: `${CANONICAL_URL}/${encodeURIComponent(person.slug)}`,
      })),
    },
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: publicFigureFaqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-3 py-6 sm:px-4 sm:py-8 lg:px-6">
      <BreadcrumbStructuredData
        items={[
          { name: "হোম", item: SITE_URL },
          { name: "বাংলাদেশ", item: `${SITE_URL}/bangladesh` },
          { name: "বিশিষ্ট ব্যক্তিবর্গ", item: CANONICAL_URL },
        ]}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([collectionPageSchema, faqSchema]),
        }}
      />

      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-1.5 text-xs text-zinc-600 dark:text-zinc-400 sm:text-sm"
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
          বিশিষ্ট ব্যক্তিবর্গ
        </span>
      </nav>

      {/* Rich Hero / Intro Section */}
      <header className="space-y-4 rounded-2xl border border-zinc-200/80 bg-zinc-400/5 p-5 dark:border-zinc-800/80 sm:p-7">
        <div className="space-y-2">
          <p className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs font-medium text-[var(--accent-ink)]">
            <Users className="size-3.5" aria-hidden="true" />
            <span>বাংলাদেশ প্রোফাইল আর্কাইভ</span>
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 sm:text-3xl lg:text-4xl">
            বাংলাদেশের বিশিষ্ট ব্যক্তিবর্গ
          </h1>
        </div>

        <div className="max-w-4xl space-y-3 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300 sm:text-base">
          {publicFigureIntroParagraphs.map((para, idx) => (
            <p key={idx}>{para}</p>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-zinc-200/70 pt-3 text-xs text-zinc-600 dark:border-zinc-800/70 dark:text-zinc-400">
          {profiles.length > 0 && (
            <span>
              মোট নথিভুক্ত প্রোফাইল:{" "}
              <strong className="font-semibold text-zinc-900 dark:text-zinc-100">
                {profiles.length} জন
              </strong>
            </span>
          )}
          {formattedLastUpdated && (
            <span>সর্বশেষ হালনাগাদ: {formattedLastUpdated}</span>
          )}
          <Link
            href="/authors"
            className="font-medium text-[var(--accent-ink)] hover:underline"
          >
            তথ্য প্রদানকারীগণ ও সম্পাদকীয় দল
          </Link>
          <Link
            href="/contact-us"
            className="font-medium text-[var(--accent-ink)] hover:underline"
          >
            সংশোধন বা নতুন প্রোফাইলের প্রস্তাব দিন
          </Link>
        </div>
      </header>

      {/* Interactive Profile Directory */}
      <PeopleClient initialProfiles={profiles} loadError={loadError} />

      {/* Category Context Overview */}
      <section
        aria-labelledby="categories-heading"
        className="space-y-4 border-t border-zinc-200/80 pt-8 dark:border-zinc-800/80"
      >
        <div className="space-y-1">
          <h2
            id="categories-heading"
            className="flex items-center gap-2 text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 sm:text-2xl"
          >
            <Layers
              className="size-5 shrink-0 text-[var(--accent-ink)]"
              aria-hidden="true"
            />
            <span>শ্রেণিবিন্যাস ও ক্ষেত্রভিত্তিক পরিচিতি</span>
          </h2>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            কর্মক্ষেত্র ও অবদানের ধরন অনুযায়ী আমাদের প্রোফাইল আর্কাইভের প্রধান বিভাগসমূহ।
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {categoryOverview.map((ctx) => (
            <div
              key={ctx.label}
              className="flex flex-col gap-1.5 rounded-2xl border border-zinc-200/80 bg-zinc-400/5 p-4 dark:border-zinc-800/80"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 sm:text-base">
                  {ctx.label}
                </h3>
                {ctx.count > 0 && (
                  <span className="shrink-0 rounded-full bg-zinc-400/15 px-2.5 py-0.5 text-xs font-medium text-zinc-700 dark:text-zinc-300">
                    {ctx.count} জন
                  </span>
                )}
              </div>
              <p className="text-xs leading-relaxed text-zinc-600 dark:text-zinc-400 sm:text-sm">
                {ctx.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Editorial Note & Methodology (E-E-A-T) */}
      <section
        aria-labelledby="methodology-heading"
        className="space-y-4 rounded-2xl border border-zinc-200/80 bg-zinc-400/5 p-5 dark:border-zinc-800/80 sm:p-6"
      >
        <h2
          id="methodology-heading"
          className="flex items-center gap-2 text-lg font-bold tracking-tight text-zinc-900 dark:text-zinc-100 sm:text-xl"
        >
          <ShieldCheck
            className="size-5 shrink-0 text-[var(--accent-ink)]"
            aria-hidden="true"
          />
          <span>সম্পাদকীয় নোট ও তথ্য যাচাইকরণ পদ্ধতি</span>
        </h2>

        <p className="max-w-4xl text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
          তথ্যবক্সের প্রতিটি জীবনী ও প্রোফাইল বাংলা একাডেমি, জাতীয় জাদুঘর,
          স্বীকৃত জীবনীগ্রন্থ, সরকারি নথি এবং নির্ভরযোগ্য সংবাদ ও গবেষণা উৎস
          পর্যালোচনা করে সংকলন করা হয়। প্রতিটি ব্যক্তিগত প্রোফাইলের{" "}
          <strong className="font-semibold text-zinc-900 dark:text-zinc-100">
            তথ্য প্রদানকারীগণ
          </strong>{" "}
          অংশে অবদানকারীদের পরিচয় সংরক্ষিত থাকে। তথ্যের নির্ভুলতা বজায় রাখতে
          পাঠকদের যেকোনো সংশোধন প্রস্তাব আমরা গুরুত্বসহকারে যাচাই করি।
        </p>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-zinc-200/70 pt-3 text-xs font-medium text-zinc-700 dark:border-zinc-800/70 dark:text-zinc-300 sm:text-sm">
          <Link
            href="/about-us"
            className="text-[var(--accent-ink)] hover:underline"
          >
            আমাদের সম্পর্কে
          </Link>
          <Link
            href="/contact-us"
            className="text-[var(--accent-ink)] hover:underline"
          >
            যোগাযোগ ও সংশোধন পাঠান
          </Link>
          <Link
            href="/editorial-policy"
            className="hover:text-[var(--accent-ink)] hover:underline"
          >
            সম্পাদকীয় নীতিমালা
          </Link>
          <Link
            href="/corrections-policy"
            className="hover:text-[var(--accent-ink)] hover:underline"
          >
            সংশোধন নীতিমালা
          </Link>
          <Link
            href="/privacy-policy"
            className="hover:text-[var(--accent-ink)] hover:underline"
          >
            গোপনীয়তা নীতি
          </Link>
        </div>
      </section>

      {/* FAQ Section */}
      <section
        aria-labelledby="faq-heading"
        className="mx-auto max-w-5xl space-y-4"
      >
        <h2
          id="faq-heading"
          className="flex items-center gap-2 text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 sm:text-2xl"
        >
          <HelpCircle
            className="size-5 shrink-0 text-[var(--accent-ink)]"
            aria-hidden="true"
          />
          <span>প্রায়শই জিজ্ঞাসিত প্রশ্নাবলি (FAQ)</span>
        </h2>

        <div className="space-y-2.5">
          {publicFigureFaqs.map((faq, idx) => (
            <details
              key={idx}
              className="group overflow-hidden rounded-2xl border border-zinc-200/80 bg-zinc-400/5 dark:border-zinc-800/80"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3.5 transition-colors hover:bg-zinc-400/10">
                <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 sm:text-base">
                  {faq.question}
                </h3>
                <ChevronDown
                  className="size-4 shrink-0 text-zinc-500 transition-transform group-open:rotate-180"
                  aria-hidden="true"
                />
              </summary>
              <div className="border-t border-zinc-200/60 px-4 pb-4 pt-3 text-sm leading-relaxed text-zinc-700 dark:border-zinc-800/60 dark:text-zinc-300">
                {faq.answer}
              </div>
            </details>
          ))}
        </div>
      </section>

      {/* Related Sections */}
      <section
        aria-labelledby="related-heading"
        className="space-y-4 border-t border-zinc-200/80 pt-8 dark:border-zinc-800/80"
      >
        <h2
          id="related-heading"
          className="text-lg font-bold tracking-tight text-zinc-900 dark:text-zinc-100 sm:text-xl"
        >
          বাংলাদেশ বিভাগের অন্যান্য তথ্যভাণ্ডার
        </h2>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {publicFigureRelatedLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="group flex flex-col justify-between gap-2 rounded-2xl border border-zinc-200/80 bg-zinc-400/5 p-4 transition-colors hover:border-zinc-400/40 hover:bg-zinc-400/10 dark:border-zinc-800/80"
            >
              <div className="space-y-1">
                <h3 className="flex items-center justify-between gap-2 text-sm font-bold text-zinc-900 transition-colors group-hover:text-[var(--accent-ink)] dark:text-zinc-100">
                  <span>{link.title}</span>
                  <ArrowRight
                    className="size-4 shrink-0 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </h3>
                <p className="text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {link.description}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
