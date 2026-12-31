import type { Metadata } from "next";
import Link from "next/link";
import SafeMediaBox from "@/components/SafeMediaBox";
import {
  ArrowRight,
  Building2,
  ChevronDown,
  ChevronRight,
  Compass,
  HelpCircle,
  Landmark,
  Map,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import BreadcrumbStructuredData from "@/components/seo/BreadcrumbStructuredData";
import PersonProfileCard, {
  type PersonProfileItem,
} from "@/components/PersonProfileCard";
import { formatBanglaDate } from "@/components/creators/ContributorsSection";
import { toAbsoluteImageUrl } from "@/lib/seo/image-seo";
import {
  buildAlternates,
  stripHtmlToText,
  truncateAtWordBoundary,
} from "@/lib/seo/metadata-helpers";

export const revalidate = 1800;

const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL || "https://admin.totthobox.com";
const SITE_URL = "https://totthobox.com";
const CANONICAL_URL = `${SITE_URL}/bangladesh`;

interface ContentListItem {
  id: number;
  title: string;
  slug: string;
  description?: string | null;
  image_url?: string | null;
  era?: string | null;
  type_label?: string | null;
  intro_category?: string | null;
  district?: string | null;
  thana?: string | null;
  updated_at?: string | null;
}

const BANGLA_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];

function toBanglaDigits(value: number): string {
  return String(value).replace(/\d/g, (d) => BANGLA_DIGITS[Number(d)] ?? d);
}

function makeExcerpt(raw?: string | null, maxLen = 150): string | null {
  const plain = stripHtmlToText(raw || "");
  if (!plain) return null;
  if (plain.length <= maxLen) return plain;
  return `${truncateAtWordBoundary(plain, maxLen)}…`;
}

const HUB_FAQS = [
  {
    question: "তথ্যবক্সের বাংলাদেশ বিভাগে কী কী তথ্য পাওয়া যাবে?",
    answer:
      "এই একীভূত হাব থেকে বাংলাদেশের পরিচিতি (বিভাগ ও জেলা), ইতিহাস ও ঐতিহ্য, বিশিষ্ট ব্যক্তিবর্গের জীবনী, ৬৪ জেলার পর্যটন কেন্দ্র এবং গুরুত্বপূর্ণ সরকারি ও ঐতিহাসিক স্থাপনার তথ্য এক জায়গায় পাবেন।",
  },
  {
    question: "তথ্যগুলো কীভাবে সংগ্রহ ও যাচাই করা হয়?",
    answer:
      "প্রতিটি নিবন্ধ ও প্রোফাইল বাংলা একাডেমি, জাতীয় জাদুঘর, সরকারি তথ্য বাতায়ন ও স্বীকৃত গবেষণা উৎস মিলিয়ে সম্পাদকীয়ভাবে যাচাই করে প্রকাশ করা হয়। প্রতিটি কনটেন্টের সাথে 'তথ্য প্রদানকারীগণ' ও সংশোধন নীতিমালার সংযোগ যুক্ত থাকে।",
  },
  {
    question: "কোনো তথ্যে ভুল পেলে বা নতুন তথ্য যোগ করতে চাইলে কী করব?",
    answer:
      "যেকোনো ভুল তারিখ, বানান বা তথ্যের অসংগতি পেলে আমাদের 'যোগাযোগ' পেজে নির্ভরযোগ্য তথ্যসূত্রসহ বার্তা পাঠাতে পারেন। সম্পাদকীয় দল যাচাই শেষে তথ্যটি হালনাগাদ করে দেয়।",
  },
  {
    question: "এই বিভাগের তথ্য কি সম্পূর্ণ বিনামূল্যে ব্যবহার করা যায়?",
    answer:
      "হ্যাঁ, শিক্ষার্থী, গবেষক, সাংবাদিক ও সাধারণ পাঠকদের জন্য তথ্যবক্সের বাংলাদেশ বিভাগের সকল তথ্য সম্পূর্ণ বিনামূল্যে উন্মুক্ত।",
  },
];

async function fetchJson<T>(path: string, tag: string): Promise<T | null> {
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      next: { revalidate: 1800, tags: [tag] },
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch (e) {
    console.error(`[bangladesh-hub] Failed to fetch ${path}:`, e);
    return null;
  }
}

export const metadata: Metadata = {
  title: "বাংলাদেশ তথ্যকোষ: ইতিহাস, পর্যটন ও স্থাপনা",
  description:
    "বাংলাদেশের পরিচিতি, বিভাগ ও জেলা, ইতিহাস, বিশিষ্ট ব্যক্তিবর্গের জীবনী, ৬৪ জেলার পর্যটন কেন্দ্র ও গুরুত্বপূর্ণ স্থাপনার প্রামাণ্য বাংলা তথ্যকোষ।",
  alternates: buildAlternates("/bangladesh"),
  openGraph: {
    title: "বাংলাদেশ তথ্যকোষ: ইতিহাস, পর্যটন ও স্থাপনা | তথ্যবক্স",
    description:
      "বাংলাদেশের পরিচিতি, ইতিহাস, বিশিষ্ট ব্যক্তিবর্গ, পর্যটন কেন্দ্র ও গুরুত্বপূর্ণ স্থাপনার প্রামাণ্য বাংলা তথ্যভাণ্ডার।",
    url: CANONICAL_URL,
    siteName: "Totthobox",
    type: "website",
    locale: "bn_BD",
    images: [
      {
        url: `${SITE_URL}/og-image.png`,
        width: 1200,
        height: 630,
        alt: "বাংলাদেশ তথ্যকোষ — তথ্যবক্স",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title:
      "বাংলাদেশ তথ্যকোষ: পরিচিতি, ইতিহাস, ব্যক্তিবর্গ, পর্যটন ও স্থাপনা | তথ্যবক্স",
    description:
      "বাংলাদেশের পরিচিতি, ইতিহাস, বিশিষ্ট ব্যক্তিবর্গ, পর্যটন কেন্দ্র ও গুরুত্বপূর্ণ স্থাপনার প্রামাণ্য বাংলা তথ্যভাণ্ডার।",
    images: [
      {
        url: `${SITE_URL}/og-image.png`,
        alt: "বাংলাদেশ তথ্যকোষ — তথ্যবক্স",
      },
    ],
  },
};

export default async function BangladeshHubPage() {
  const [introRes, peopleRes, historyRes, tourismRes, establishmentRes] =
    await Promise.all([
      fetchJson<{
        data?: Record<string, ContentListItem[]>;
        total?: number;
      }>("/api/intro-bd", "introduction-list"),
      fetchJson<{
        data?: PersonProfileItem[];
        meta?: { total?: number };
      }>("/api/people?page=1&per_page=4", "people-list"),
      fetchJson<{
        data?: ContentListItem[];
        meta?: { total?: number };
      }>("/api/history-bd?page=1&per_page=5", "history-bd-list"),
      fetchJson<{
        data?: ContentListItem[];
        meta?: { total?: number };
      }>("/api/tourism-bd?page=1&per_page=5", "tourism-list"),
      fetchJson<{
        data?: ContentListItem[];
        meta?: { total?: number };
      }>("/api/establishment-bd?page=1&per_page=5", "establishment-bd-list"),
    ]);

  const introGrouped = introRes?.data ?? {};
  const allIntroItems = Object.values(introGrouped).flat();
  const introItems = allIntroItems.slice(0, 6);
  const peopleItems = (peopleRes?.data ?? []).slice(0, 4).map((p) => ({
    ...p,
    name: p.name.trim(),
    categories: p.categories
      ?.map((c) => ({ ...c, name: c.name.trim() }))
      .filter((c) => c.name.length > 0),
  }));
  const historyItems = (historyRes?.data ?? []).slice(0, 5);
  const tourismItems = (tourismRes?.data ?? []).slice(0, 5);
  const establishmentItems = (establishmentRes?.data ?? []).slice(0, 5);

  // Pick spotlight items (flagship asymmetric feature)
  const primarySpotlight = historyItems[0]
    ? {
        ...historyItems[0],
        href: `/bangladesh/history/${encodeURIComponent(historyItems[0].slug)}`,
        kicker: historyItems[0].era || "ইতিহাস ও ঐতিহ্য",
      }
    : null;
  const secondarySpotlight = tourismItems[0]
    ? {
        ...tourismItems[0],
        href: `/bangladesh/tourism/${encodeURIComponent(tourismItems[0].slug)}`,
        kicker: tourismItems[0].type_label || "দর্শনীয় স্থান",
      }
    : null;

  const historyListItems = primarySpotlight
    ? historyItems.slice(1, 5)
    : historyItems.slice(0, 4);
  const tourismListItems = secondarySpotlight
    ? tourismItems.slice(1, 5)
    : tourismItems.slice(0, 4);

  const primarySpotlightImg = toAbsoluteImageUrl(primarySpotlight?.image_url);
  const secondarySpotlightImg = toAbsoluteImageUrl(
    secondarySpotlight?.image_url,
  );

  // Compute latest updated timestamp for E-E-A-T freshness indicator
  const latestTimestamp = [
    ...allIntroItems,
    ...historyItems,
    ...tourismItems,
    ...establishmentItems,
  ]
    .map((item) => item.updated_at)
    .filter((d): d is string => Boolean(d))
    .sort()
    .pop();
  const formattedLastUpdated = formatBanglaDate(latestTimestamp);

  const sectionLinks = [
    {
      id: "introduction",
      label: "পরিচিতি",
      href: "/bangladesh/introduction",
      description: "বিভাগ, জেলা, ভূগোল ও মৌলিক প্রশাসনিক তথ্য।",
      count: introRes?.total ?? allIntroItems.length,
      icon: Map,
    },
    {
      id: "public-figure",
      label: "বিশিষ্ট ব্যক্তিবর্গ",
      href: "/bangladesh/public-figure",
      description: "কবি, সাহিত্যিক, বিজ্ঞানী, শিল্পী ও উদ্যোক্তাদের জীবনী।",
      count: peopleRes?.meta?.total ?? peopleItems.length,
      icon: Users,
    },
    {
      id: "history",
      label: "ইতিহাস",
      href: "/bangladesh/history",
      description: "প্রাচীনকাল, মধ্যযুগ ও মুক্তিযুদ্ধের ঐতিহাসিক নিদর্শন।",
      count: historyRes?.meta?.total ?? historyItems.length,
      icon: Landmark,
    },
    {
      id: "tourism",
      label: "পর্যটন",
      href: "/bangladesh/tourism",
      description: "৬৪ জেলার দর্শনীয় স্থান ও ভ্রমণ নির্দেশিকা।",
      count: tourismRes?.meta?.total ?? tourismItems.length,
      icon: Compass,
    },
    {
      id: "establishment",
      label: "স্থাপনা ও প্রতিষ্ঠান",
      href: "/bangladesh/establishment",
      description: "সরকারি-বেসরকারি প্রতিষ্ঠান, স্মৃতিসৌধ ও ঐতিহাসিক ভবন।",
      count: establishmentRes?.meta?.total ?? establishmentItems.length,
      icon: Building2,
    },
  ];

  const collectionSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "বাংলাদেশ তথ্যকোষ: পরিচিতি, ইতিহাস, ব্যক্তিবর্গ, পর্যটন ও স্থাপনা",
    description:
      "বাংলাদেশের পরিচিতি, ইতিহাস, বিশিষ্ট ব্যক্তিবর্গ, পর্যটন কেন্দ্র ও গুরুত্বপূর্ণ স্থাপনার প্রামাণ্য বাংলা তথ্যভাণ্ডার।",
    url: CANONICAL_URL,
    inLanguage: "bn",
    ...(latestTimestamp ? { dateModified: latestTimestamp } : {}),
    isPartOf: {
      "@type": "WebSite",
      name: "তথ্যবক্স",
      url: SITE_URL,
    },
    mainEntity: {
      "@type": "ItemList",
      itemListElement: sectionLinks.map((sec, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        name: sec.label,
        url: `${SITE_URL}${sec.href}`,
      })),
    },
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: HUB_FAQS.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };

  return (
    <div className="mx-auto max-w-7xl space-y-12 px-3 py-6 sm:px-4 sm:py-8 lg:px-6">
      <BreadcrumbStructuredData
        items={[
          { name: "হোম", item: SITE_URL },
          { name: "বাংলাদেশ", item: CANONICAL_URL },
        ]}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([collectionSchema, faqSchema]),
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
        <ChevronRight
          className="size-3.5 shrink-0 opacity-60"
          aria-hidden="true"
        />
        <span
          aria-current="page"
          className="font-medium text-zinc-900 dark:text-zinc-100"
        >
          বাংলাদেশ
        </span>
      </nav>

      {/* 1. Editorial Hero + Key Stats + Quick Jump Strip */}
      <header className="space-y-6 rounded-2xl border border-zinc-200/80 bg-zinc-400/5 p-5 dark:border-zinc-800/80 sm:p-8">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="space-y-3 lg:col-span-8">
            <p className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs font-medium text-[var(--accent-ink)]">
              <Map className="size-3.5" aria-hidden="true" />
              <span>তথ্যবক্স বাংলাদেশ হাব</span>
            </p>
            <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 sm:text-3xl lg:text-4xl">
              বাংলাদেশ তথ্যকোষ
            </h1>
            <p className="max-w-3xl text-sm leading-relaxed text-zinc-700 dark:text-zinc-300 sm:text-base">
              ৮টি বিভাগ ও ৬৪ জেলার পরিচিতি, হাজার বছরের ইতিহাস ও মুক্তিযুদ্ধ,
              বরেণ্য ব্যক্তিবর্গের জীবনী, দর্শনীয় পর্যটন কেন্দ্র এবং
              গুরুত্বপূর্ণ স্থাপনার প্রামাণ্য বাংলা তথ্যভাণ্ডার — শিক্ষার্থী,
              গবেষক ও সাধারণ পাঠকের জন্য এক প্ল্যাটফর্মে সাজানো।
            </p>
          </div>

          {/* Compact Stat Strip */}
          <dl className="grid grid-cols-3 gap-2.5 lg:col-span-4">
            <div className="rounded-xl border border-zinc-200/80 bg-white/60 px-3 py-2.5 dark:border-zinc-800/80 dark:bg-zinc-900/60">
              <dt className="text-xs text-zinc-500 dark:text-zinc-400">বিভাগ</dt>
              <dd className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
                ৮টি
              </dd>
            </div>
            <div className="rounded-xl border border-zinc-200/80 bg-white/60 px-3 py-2.5 dark:border-zinc-800/80 dark:bg-zinc-900/60">
              <dt className="text-xs text-zinc-500 dark:text-zinc-400">জেলা</dt>
              <dd className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
                ৬৪টি
              </dd>
            </div>
            <div className="rounded-xl border border-zinc-200/80 bg-white/60 px-3 py-2.5 dark:border-zinc-800/80 dark:bg-zinc-900/60">
              <dt className="text-xs text-zinc-500 dark:text-zinc-400">
                প্রধান শাখা
              </dt>
              <dd className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
                ৫টি
              </dd>
            </div>
          </dl>
        </div>

        {/* Quick Jump Pills */}
        <nav
          aria-label="বাংলাদেশ বিভাগের সূচিপত্র"
          className="flex flex-wrap gap-2 border-t border-zinc-200/70 pt-4 dark:border-zinc-800/70"
        >
          {sectionLinks.map((sec) => {
            const Icon = sec.icon;
            return (
              <a
                key={sec.id}
                href={`#${sec.id}`}
                className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-white/70 px-3.5 py-1.5 text-xs font-medium text-zinc-800 transition-colors hover:border-zinc-400 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900/60 dark:text-zinc-200 dark:hover:bg-zinc-800"
              >
                <Icon className="size-3.5 opacity-75" aria-hidden="true" />
                <span>{sec.label}</span>
              </a>
            );
          })}
        </nav>
      </header>

      {/* 2. Featured Spotlight (Asymmetric Split Framing) */}
      {(primarySpotlight || secondarySpotlight) && (
        <section
          aria-labelledby="spotlight-heading"
          className="space-y-4"
        >
          <h2
            id="spotlight-heading"
            className="flex items-center gap-2 text-lg font-bold tracking-tight text-zinc-900 dark:text-zinc-100 sm:text-xl"
          >
            <Sparkles
              className="size-5 shrink-0 text-[var(--accent-ink)]"
              aria-hidden="true"
            />
            <span>বাছাইকৃত পাঠ</span>
          </h2>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            {primarySpotlight && (
              <Link
                href={primarySpotlight.href}
                className={
                  primarySpotlightImg
                    ? "group grid overflow-hidden rounded-2xl border border-zinc-200/80 bg-zinc-400/5 transition-colors hover:border-zinc-400/50 dark:border-zinc-800/80 sm:grid-cols-12 lg:col-span-8"
                    : "group flex flex-col justify-between gap-4 rounded-r-2xl rounded-l-sm border border-zinc-200/80 border-l-2 border-l-[var(--accent-primary)] bg-zinc-400/5 p-5 transition-colors hover:border-zinc-400/50 dark:border-zinc-800/80 dark:border-l-[var(--accent-primary)] sm:p-6 lg:col-span-8"
                }
              >
                {primarySpotlightImg && (
                  <SafeMediaBox
                    src={primarySpotlightImg}
                    alt={primarySpotlight.title}
                    priority
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="relative aspect-[16/10] w-full overflow-hidden bg-zinc-400/10 sm:col-span-6 sm:aspect-auto sm:min-h-60"
                    imageClassName="object-cover transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transition-none"
                  />
                )}
                <div
                  className={
                    primarySpotlightImg
                      ? "flex flex-col justify-between gap-3 p-5 sm:col-span-6 sm:p-6"
                      : "flex flex-1 flex-col justify-between gap-3"
                  }
                >
                  <div className="space-y-2.5">
                    <span className="inline-block rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 text-xs font-medium text-[var(--accent-ink)]">
                      {primarySpotlight.kicker}
                    </span>
                    <h3 className="text-lg font-bold leading-snug text-zinc-900 transition-colors group-hover:text-[var(--accent-ink)] dark:text-zinc-100 sm:text-xl">
                      {primarySpotlight.title}
                    </h3>
                    {makeExcerpt(
                      primarySpotlight.description,
                      primarySpotlightImg ? 150 : 220,
                    ) && (
                      <p className="line-clamp-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                        {makeExcerpt(
                          primarySpotlight.description,
                          primarySpotlightImg ? 150 : 220,
                        )}
                      </p>
                    )}
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--accent-ink)]">
                    <span>বিস্তারিত পড়ুন</span>
                    <ArrowRight
                      className="size-4 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </span>
                </div>
              </Link>
            )}

            {secondarySpotlight && (
              <Link
                href={secondarySpotlight.href}
                className={
                  secondarySpotlightImg
                    ? "group flex flex-col overflow-hidden rounded-2xl border border-zinc-200/80 bg-zinc-400/5 transition-colors hover:border-zinc-400/50 dark:border-zinc-800/80 lg:col-span-4"
                    : "group flex flex-col justify-between gap-3 rounded-r-2xl rounded-l-sm border border-zinc-200/80 border-l-2 border-l-[var(--accent-primary)] bg-zinc-400/5 p-5 transition-colors hover:border-zinc-400/50 dark:border-zinc-800/80 dark:border-l-[var(--accent-primary)] lg:col-span-4"
                }
              >
                {secondarySpotlightImg && (
                  <SafeMediaBox
                    src={secondarySpotlightImg}
                    alt={secondarySpotlight.title}
                    sizes="(max-width: 1024px) 100vw, 33vw"
                    className="relative aspect-[16/9] w-full overflow-hidden bg-zinc-400/10"
                    imageClassName="object-cover transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transition-none"
                  />
                )}
                <div
                  className={
                    secondarySpotlightImg
                      ? "flex flex-1 flex-col justify-between gap-2 p-4 sm:p-5"
                      : "flex flex-1 flex-col justify-between gap-3"
                  }
                >
                  <div className="space-y-1.5">
                    <span className="inline-block rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 text-xs font-medium text-[var(--accent-ink)]">
                      {secondarySpotlight.kicker}
                    </span>
                    <h3 className="line-clamp-2 text-base font-bold leading-snug text-zinc-900 transition-colors group-hover:text-[var(--accent-ink)] dark:text-zinc-100">
                      {secondarySpotlight.title}
                    </h3>
                    {!secondarySpotlightImg &&
                      makeExcerpt(secondarySpotlight.description, 140) && (
                        <p className="line-clamp-3 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400 sm:text-sm">
                          {makeExcerpt(secondarySpotlight.description, 140)}
                        </p>
                      )}
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-zinc-700 group-hover:text-[var(--accent-ink)] dark:text-zinc-300">
                    <span>ভ্রমণ গাইড দেখুন</span>
                    <ArrowRight className="size-3.5" aria-hidden="true" />
                  </span>
                </div>
              </Link>
            )}
          </div>
        </section>
      )}

      {/* 3. Public Figures (Portrait-First Cards) */}
      <section
        id="public-figure"
        aria-labelledby="people-heading"
        className="space-y-4 border-t border-zinc-200/80 pt-10 scroll-mt-20 dark:border-zinc-800/80"
      >
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div className="space-y-1">
            <h2
              id="people-heading"
              className="flex items-center gap-2 text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 sm:text-2xl"
            >
              <Users
                className="size-5 shrink-0 text-[var(--accent-ink)]"
                aria-hidden="true"
              />
              <span>বিশিষ্ট ব্যক্তিবর্গ</span>
            </h2>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              কবি, সাহিত্যিক, বিজ্ঞানী, শিল্পী, সমাজসংস্কারক ও প্রযুক্তি
              উদ্যোক্তাদের প্রামাণ্য জীবনী।
            </p>
          </div>
          <Link
            href="/bangladesh/public-figure"
            className="inline-flex items-center gap-1 text-sm font-medium text-[var(--accent-ink)] hover:underline"
          >
            <span>সব প্রোফাইল দেখুন</span>
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>

        {peopleItems.length > 0 && (
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {peopleItems.map((person) => (
              <li key={person.id} className="h-full">
                <PersonProfileCard person={person} headingLevel="h3" />
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* 4. Introduction / Overview Blocks (Editorial Typography-Led) */}
      <section
        id="introduction"
        aria-labelledby="intro-heading"
        className="space-y-4 border-t border-zinc-200/80 pt-10 scroll-mt-20 dark:border-zinc-800/80"
      >
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div className="space-y-1">
            <h2
              id="intro-heading"
              className="flex items-center gap-2 text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 sm:text-2xl"
            >
              <Map
                className="size-5 shrink-0 text-[var(--accent-ink)]"
                aria-hidden="true"
              />
              <span>বাংলাদেশের পরিচিতি</span>
            </h2>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              বিভাগ, জেলা, ভূগোল, প্রশাসন ও মৌলিক সাধারণ তথ্য।
            </p>
          </div>
          <Link
            href="/bangladesh/introduction"
            className="inline-flex items-center gap-1 text-sm font-medium text-[var(--accent-ink)] hover:underline"
          >
            <span>সম্পূর্ণ পরিচিতি</span>
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>

        {introItems.length > 0 && (
          <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2 lg:grid-cols-3">
            {introItems.map((item) => {
              const excerpt = makeExcerpt(item.description, 120);
              return (
                <Link
                  key={item.id}
                  href={`/bangladesh/introduction/${encodeURIComponent(item.slug)}`}
                  className="group flex flex-col gap-2 rounded-r-xl rounded-l-sm border border-zinc-200/80 border-l-2 border-l-[var(--accent-primary)] bg-zinc-400/5 p-4 transition-colors hover:bg-zinc-400/10 dark:border-zinc-800/80 dark:border-l-[var(--accent-primary)]"
                >
                  {item.intro_category && (
                    <span className="text-xs font-medium text-[var(--accent-ink)]">
                      {item.intro_category}
                    </span>
                  )}
                  <h3 className="text-base font-bold leading-snug text-zinc-900 transition-colors group-hover:text-[var(--accent-ink)] dark:text-zinc-100">
                    {item.title}
                  </h3>
                  {excerpt && (
                    <p className="line-clamp-2 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400 sm:text-sm">
                      {excerpt}
                    </p>
                  )}
                </Link>
              );
            })}
          </div>
        )}
      </section>

      {/* 5. History & Tourism (Compact Split Magazine Columns) */}
      <div className="grid grid-cols-1 gap-8 border-t border-zinc-200/80 pt-10 dark:border-zinc-800/80 lg:grid-cols-2">
        {/* History List */}
        <section
          id="history"
          aria-labelledby="history-heading"
          className="space-y-4 scroll-mt-20"
        >
          <div className="flex items-end justify-between gap-2">
            <h2
              id="history-heading"
              className="flex items-center gap-2 text-lg font-bold tracking-tight text-zinc-900 dark:text-zinc-100 sm:text-xl"
            >
              <Landmark
                className="size-5 shrink-0 text-[var(--accent-ink)]"
                aria-hidden="true"
              />
              <span>ঐতিহাসিক স্থান ও নিদর্শন</span>
            </h2>
            <Link
              href="/bangladesh/history"
              className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-[var(--accent-ink)] hover:underline sm:text-sm"
            >
              <span>আরও ইতিহাস</span>
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>

          <ul className="divide-y divide-zinc-200/80 rounded-2xl border border-zinc-200/80 bg-zinc-400/5 dark:divide-zinc-800/80 dark:border-zinc-800/80">
            {historyListItems.map((item) => {
              const img = toAbsoluteImageUrl(item.image_url);
              return (
                <li key={item.id}>
                  <Link
                    href={`/bangladesh/history/${encodeURIComponent(item.slug)}`}
                    className="group flex items-center gap-3.5 p-3.5 transition-colors hover:bg-zinc-400/10"
                  >
                    {img && (
                      <SafeMediaBox
                        src={img}
                        alt={item.title}
                        sizes="64px"
                        className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-zinc-400/10"
                      />
                    )}
                    <div className="min-w-0 flex-1 space-y-0.5">
                      {item.era && (
                        <span className="block truncate text-xs text-[var(--accent-ink)]">
                          {item.era}
                        </span>
                      )}
                      <h3 className="truncate text-sm font-semibold text-zinc-900 group-hover:text-[var(--accent-ink)] dark:text-zinc-100 sm:text-base">
                        {item.title}
                      </h3>
                      {makeExcerpt(item.description, 85) && (
                        <p className="line-clamp-1 text-xs text-zinc-600 dark:text-zinc-400">
                          {makeExcerpt(item.description, 85)}
                        </p>
                      )}
                    </div>
                    <ChevronRight
                      className="size-4 shrink-0 text-zinc-400 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>

        {/* Tourism List */}
        <section
          id="tourism"
          aria-labelledby="tourism-heading"
          className="space-y-4 scroll-mt-20"
        >
          <div className="flex items-end justify-between gap-2">
            <h2
              id="tourism-heading"
              className="flex items-center gap-2 text-lg font-bold tracking-tight text-zinc-900 dark:text-zinc-100 sm:text-xl"
            >
              <Compass
                className="size-5 shrink-0 text-[var(--accent-ink)]"
                aria-hidden="true"
              />
              <span>পর্যটন ও ভ্রমণ গাইড</span>
            </h2>
            <Link
              href="/bangladesh/tourism"
              className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-[var(--accent-ink)] hover:underline sm:text-sm"
            >
              <span>সব ভ্রমণ স্থান</span>
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>

          <ul className="divide-y divide-zinc-200/80 rounded-2xl border border-zinc-200/80 bg-zinc-400/5 dark:divide-zinc-800/80 dark:border-zinc-800/80">
            {tourismListItems.map((item) => {
              const img = toAbsoluteImageUrl(item.image_url);
              const location = [item.thana, item.district]
                .filter(Boolean)
                .join(", ");
              return (
                <li key={item.id}>
                  <Link
                    href={`/bangladesh/tourism/${encodeURIComponent(item.slug)}`}
                    className="group flex items-center gap-3.5 p-3.5 transition-colors hover:bg-zinc-400/10"
                  >
                    {img && (
                      <SafeMediaBox
                        src={img}
                        alt={item.title}
                        sizes="64px"
                        className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-zinc-400/10"
                      />
                    )}
                    <div className="min-w-0 flex-1 space-y-0.5">
                      {(item.type_label || location) && (
                        <span className="block truncate text-xs text-[var(--accent-ink)]">
                          {[item.type_label, location].filter(Boolean).join(" • ")}
                        </span>
                      )}
                      <h3 className="truncate text-sm font-semibold text-zinc-900 group-hover:text-[var(--accent-ink)] dark:text-zinc-100 sm:text-base">
                        {item.title}
                      </h3>
                      {makeExcerpt(item.description, 85) && (
                        <p className="line-clamp-1 text-xs text-zinc-600 dark:text-zinc-400">
                          {makeExcerpt(item.description, 85)}
                        </p>
                      )}
                    </div>
                    <ChevronRight
                      className="size-4 shrink-0 text-zinc-400 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      </div>

      {/* 6. Utility / Sub-Section Directory (Compact Horizontal Rows) */}
      <section
        id="establishment"
        aria-labelledby="sections-heading"
        className="space-y-4 border-t border-zinc-200/80 pt-10 scroll-mt-20 dark:border-zinc-800/80"
      >
        <div className="space-y-1">
          <h2
            id="sections-heading"
            className="flex items-center gap-2 text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 sm:text-2xl"
          >
            <Building2
              className="size-5 shrink-0 text-[var(--accent-ink)]"
              aria-hidden="true"
            />
            <span>সকল বাংলাদেশ ডিরেক্টরি</span>
          </h2>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            সরাসরি যেকোনো উপ-বিভাগে গিয়ে সার্চ ও ফিল্টারের মাধ্যমে বিস্তারিত
            তথ্য দেখুন।
          </p>
        </div>

        <ul className="divide-y divide-zinc-200/80 rounded-2xl border border-zinc-200/80 bg-zinc-400/5 dark:divide-zinc-800/80 dark:border-zinc-800/80">
          {sectionLinks.map((sec) => {
            const Icon = sec.icon;
            return (
              <li key={sec.href}>
                <Link
                  href={sec.href}
                  className="group flex items-center justify-between gap-4 px-4 py-3.5 transition-colors hover:bg-zinc-400/10 sm:px-5"
                >
                  <div className="flex min-w-0 items-center gap-3.5">
                    <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent-ink)]">
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold text-zinc-900 transition-colors group-hover:text-[var(--accent-ink)] dark:text-zinc-100 sm:text-base">
                        {sec.label}
                      </h3>
                      <p className="truncate text-xs text-zinc-600 dark:text-zinc-400 sm:text-sm">
                        {sec.description}
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    {sec.count > 0 && (
                      <span className="hidden rounded-full bg-zinc-400/15 px-2.5 py-0.5 text-xs font-medium text-zinc-700 dark:text-zinc-300 sm:inline-block">
                        {toBanglaDigits(sec.count)}টি
                      </span>
                    )}
                    <ArrowRight
                      className="size-4 text-zinc-400 transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--accent-ink)]"
                      aria-hidden="true"
                    />
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      {/* 7. FAQ Section */}
      <section
        aria-labelledby="hub-faq-heading"
        className="mx-auto max-w-5xl space-y-4"
      >
        <h2
          id="hub-faq-heading"
          className="flex items-center gap-2 text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 sm:text-2xl"
        >
          <HelpCircle
            className="size-5 shrink-0 text-[var(--accent-ink)]"
            aria-hidden="true"
          />
          <span>প্রায়শই জিজ্ঞাসিত প্রশ্নাবলি (FAQ)</span>
        </h2>

        <div className="space-y-2.5">
          {HUB_FAQS.map((faq, idx) => (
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

      {/* 8. Verification Footer & Trust Signals */}
      <section
        aria-labelledby="editorial-heading"
        className="space-y-4 rounded-2xl border border-zinc-200/80 bg-zinc-400/5 p-5 dark:border-zinc-800/80 sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2
            id="editorial-heading"
            className="flex items-center gap-2 text-lg font-bold tracking-tight text-zinc-900 dark:text-zinc-100 sm:text-xl"
          >
            <ShieldCheck
              className="size-5 shrink-0 text-[var(--accent-ink)]"
              aria-hidden="true"
            />
            <span>সম্পাদকীয় নোট ও তথ্য যাচাইকরণ</span>
          </h2>
          {formattedLastUpdated && (
            <span className="text-xs text-zinc-600 dark:text-zinc-400">
              সর্বশেষ হালনাগাদ: {formattedLastUpdated}
            </span>
          )}
        </div>
        <p className="max-w-4xl text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
          তথ্যবক্সের বাংলাদেশ বিভাগের সকল তথ্য সরকারি বাতায়ন, বাংলা একাডেমি,
          জাতীয় জাদুঘর এবং স্বীকৃত জীবনী ও গবেষণা উৎস থেকে সংকলন ও যাচাই করা
          হয়। প্রতিটি নিবন্ধ ও প্রোফাইলে{" "}
          <strong className="font-semibold text-zinc-900 dark:text-zinc-100">
            তথ্য প্রদানকারীগণ
          </strong>{" "}
          অংশে অবদানকারীদের পরিচয় সংরক্ষিত থাকে।
        </p>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-zinc-200/70 pt-3 text-xs font-medium text-zinc-700 dark:border-zinc-800/70 dark:text-zinc-300 sm:text-sm">
          <Link
            href="/authors"
            className="text-[var(--accent-ink)] hover:underline"
          >
            তথ্য প্রদানকারীগণ ও সম্পাদকীয় দল
          </Link>
          <Link
            href="/about-us"
            className="hover:text-[var(--accent-ink)] hover:underline"
          >
            আমাদের সম্পর্কে
          </Link>
          <Link
            href="/contact-us"
            className="hover:text-[var(--accent-ink)] hover:underline"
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
    </div>
  );
}
