import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, ShieldCheck } from "lucide-react";
import IntroductionClient, {
  type IntroApiResponse,
} from "./IntroductionClient";
import EditorialSection from "@/components/EditorialSection";
import BreadcrumbStructuredData from "@/components/seo/BreadcrumbStructuredData";
import { bangladeshIntroductionArticle } from "@/lib/content/sections/bangladesh-introduction";

export const revalidate = 1800;

const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL || "https://admin.totthobox.com";
const SITE_URL = "https://totthobox.com";
const CANONICAL_URL = `${SITE_URL}/bangladesh/introduction`;

async function getInitialData(): Promise<IntroApiResponse | null> {
  try {
    const response = await fetch(`${API_BASE}/api/intro-bd`, {
      next: { revalidate: 1800, tags: ["introduction-list"] },
    });
    if (!response.ok) return null;
    return (await response.json()) as IntroApiResponse;
  } catch (e) {
    console.error("[introduction] Failed to load initial data:", e);
    return null;
  }
}

export const metadata: Metadata = {
  title: "বাংলাদেশ পরিচিতি: বিভাগ, জেলা ও সাধারণ তথ্য",
  description:
    "বাংলাদেশের ৮টি বিভাগ, ৬৪টি জেলা, ভৌগোলিক অবস্থান, জাতীয় প্রতীক, নদ-নদী ও সংস্কৃতির প্রামাণ্য পরিচিতি এবং সাধারণ তথ্যের সম্পূর্ণ বাংলা ডিরেক্টরি।",
  alternates: {
    canonical: CANONICAL_URL,
    languages: {
      "bn-BD": CANONICAL_URL,
      "x-default": CANONICAL_URL,
    },
  },
  openGraph: {
    title: "বাংলাদেশ পরিচিতি: বিভাগ, জেলা ও সাধারণ তথ্য | তথ্যবক্স",
    description:
      "বাংলাদেশের ৮টি বিভাগ, ৬৪টি জেলা, ভৌগোলিক অবস্থান, জাতীয় প্রতীক ও সংস্কৃতির প্রামাণ্য পরিচিতি।",
    url: CANONICAL_URL,
    siteName: "Totthobox",
    type: "website",
    locale: "bn_BD",
    images: [
      {
        url: `${SITE_URL}/og-image.png`,
        width: 1200,
        height: 630,
        alt: "বাংলাদেশ পরিচিতি — তথ্যবক্স",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "বাংলাদেশ পরিচিতি: বিভাগ, জেলা ও সাধারণ তথ্য | তথ্যবক্স",
    description:
      "বাংলাদেশের ৮টি বিভাগ, ৬৪টি জেলা, ভৌগোলিক অবস্থান, জাতীয় প্রতীক ও সংস্কৃতির প্রামাণ্য পরিচিতি।",
    images: [
      {
        url: `${SITE_URL}/og-image.png`,
        alt: "বাংলাদেশ পরিচিতি — তথ্যবক্স",
      },
    ],
  },
};

export default async function IntroductionPage() {
  const initialData = await getInitialData();
  const grouped = initialData?.data ?? {};
  const flatItems = Object.values(grouped)
    .flat()
    .filter((item) => item && item.slug && item.title);

  const collectionSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "বাংলাদেশ পরিচিতি: বিভাগ, জেলা ও সাধারণ তথ্য",
    description:
      "বাংলাদেশের ৮টি বিভাগ, ৬৪টি জেলা, ভৌগোলিক অবস্থান, জাতীয় প্রতীক, নদ-নদী ও সংস্কৃতির প্রামাণ্য পরিচিতি।",
    url: CANONICAL_URL,
    inLanguage: "bn",
    isPartOf: {
      "@type": "WebSite",
      name: "তথ্যবক্স",
      url: SITE_URL,
    },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: flatItems.length,
      itemListElement: flatItems.slice(0, 50).map((item, idx) => ({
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
          { name: "বাংলাদেশ পরিচিতি", item: CANONICAL_URL },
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
          বাংলাদেশ পরিচিতি
        </span>
      </nav>

      <IntroductionClient initialData={initialData} />

      {/* Editorial Section (600+ words + FAQPage JSON-LD + authoritative sources) */}
      <EditorialSection article={bangladeshIntroductionArticle} />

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
          এই বিভাগের তথ্যসমূহ{" "}
          <strong className="font-semibold text-zinc-900 dark:text-zinc-100">
            তথ্য প্রদানকারীগণ
          </strong>{" "}
          ও সম্পাদকীয় দলের মাধ্যমে সরকারি নথি ও স্বীকৃত উৎস থেকে যাচাই করা
          হয়।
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
