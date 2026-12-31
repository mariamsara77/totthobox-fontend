import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, ShieldAlert, ShieldCheck } from "lucide-react";
import EditorialSection from "@/components/EditorialSection";
import BreadcrumbStructuredData from "@/components/seo/BreadcrumbStructuredData";
import { signsArticle } from "@/lib/content/sections/signs";
import { fetchApi } from "@/lib/api/fetcher";
import { CACHE_TAGS } from "@/lib/cache-config";

export const revalidate = 1800;

const SITE_URL = "https://totthobox.com";
const CANONICAL_URL = `${SITE_URL}/signs`;

interface SignCategory {
  id?: number;
  name: string;
  slug: string;
  count?: number;
}

export const metadata: Metadata = {
  title: "চিহ্ন ও প্রতীক: ট্রাফিক সাইন ও জরুরি সংকেত গাইড",
  description:
    "বাংলাদেশের সকল ট্রাফিক সাইন, রোড চিহ্ন, জরুরি ও অগ্নিনির্বাপণ সংকেতের সচিত্র তালিকা, সঠিক অর্থ ও ব্যবহারবিধি জানুন তথ্যবক্সে।",
  alternates: {
    canonical: CANONICAL_URL,
    languages: {
      "bn-BD": CANONICAL_URL,
      "x-default": CANONICAL_URL,
    },
  },
  openGraph: {
    title: "চিহ্ন ও প্রতীক: ট্রাফিক সাইন ও জরুরি সংকেত গাইড | তথ্যবক্স",
    description:
      "বাংলাদেশের সকল ট্রাফিক সাইন, রোড চিহ্ন ও জরুরি সংকেতের সচিত্র তালিকা ও অর্থ।",
    url: CANONICAL_URL,
    siteName: "Totthobox",
    type: "website",
    locale: "bn_BD",
    images: [
      {
        url: `${SITE_URL}/og-image.png`,
        width: 1200,
        height: 630,
        alt: "চিহ্ন ও প্রতীক — তথ্যবক্স",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "চিহ্ন ও প্রতীক | তথ্যবক্স",
    description: "বাংলাদেশের সকল ট্রাফিক সাইন ও জরুরি সংকেতের সচিত্র তালিকা।",
    images: [{ url: `${SITE_URL}/og-image.png`, alt: "চিহ্ন ও প্রতীক — তথ্যবক্স" }],
  },
};

export default async function SignsHubPage() {
  const cats = await fetchApi<SignCategory[]>("/api/sidebar/sign-categories", {
    revalidate: 1800,
    tags: [CACHE_TAGS.SIGNS],
  }).catch(() => null);

  const categories = Array.isArray(cats) ? cats.filter((c) => c?.slug && c?.name) : [];

  const collectionSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "চিহ্ন ও প্রতীক: ট্রাফিক সাইন ও জরুরি সংকেত গাইড",
    description:
      "বাংলাদেশের সকল ট্রাফিক সাইন, রোড চিহ্ন ও জরুরি সংকেতের সচিত্র তালিকা।",
    url: CANONICAL_URL,
    inLanguage: "bn",
    isPartOf: {
      "@type": "WebSite",
      name: "তথ্যবক্স",
      url: SITE_URL,
    },
    mainEntity: {
      "@type": "ItemList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "সকল ট্রাফিক সাইন ও প্রতীক",
          url: `${SITE_URL}/signs/all`,
        },
        ...categories.map((cat, idx) => ({
          "@type": "ListItem",
          position: idx + 2,
          name: cat.name,
          url: `${SITE_URL}/signs/${encodeURIComponent(cat.slug)}`,
        })),
      ],
    },
  };

  return (
    <div className="mx-auto w-full min-w-0 max-w-6xl space-y-8 overflow-x-clip px-3 py-6 sm:px-4 sm:py-8">
      <BreadcrumbStructuredData
        items={[
          { name: "হোম", item: SITE_URL },
          { name: "চিহ্ন ও প্রতীক", item: CANONICAL_URL },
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
        <span
          aria-current="page"
          className="font-medium text-zinc-900 dark:text-zinc-100"
        >
          চিহ্ন ও প্রতীক
        </span>
      </nav>

      {/* Header */}
      <header className="space-y-3 rounded-2xl border border-zinc-200/80 bg-zinc-400/5 p-5 dark:border-zinc-800/80 sm:p-6">
        <p className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs font-medium text-[var(--accent-ink)]">
          <ShieldAlert className="size-3.5" aria-hidden="true" />
          <span>বাংলাদেশ সাইন ও প্রতীক ডিরেক্টরি</span>
        </p>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 sm:text-3xl">
          চিহ্ন ও প্রতীক
        </h1>
        <p className="max-w-3xl text-sm leading-[1.75] text-zinc-600 dark:text-zinc-400 sm:text-base">
          বাংলাদেশের রাস্তার ট্রাফিক সাইন, সতর্কতামূলক সংকেত, জরুরি সেবা ও
          অগ্নিনির্বাপণ চিহ্নের সচিত্র নির্দেশিকা। বিভাগ নির্বাচন করে প্রতিটি
          চিহ্নের সঠিক অর্থ ও ব্যবহারবিধি জানুন।
        </p>
      </header>

      {/* Category Showcase Grid */}
      <section aria-label="চিহ্ন ও প্রতীকের বিভাগসমূহ" className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Link
          href="/signs/all"
          className="group flex flex-col justify-between gap-2 rounded-r-xl rounded-l-sm border border-zinc-200/80 border-l-2 border-l-[var(--accent-primary)] bg-zinc-400/5 p-5 transition-colors hover:bg-zinc-400/10 dark:border-zinc-800/80 dark:border-l-[var(--accent-primary)]"
        >
          <h2 className="text-base font-bold text-zinc-900 group-hover:text-[var(--accent-ink)] dark:text-zinc-100">
            সকল চিহ্ন ও ট্রাফিক সাইন
          </h2>
          <p className="text-xs leading-[1.75] text-zinc-600 dark:text-zinc-400 sm:text-sm">
            সমস্ত বিভাগের সব রোড সাইন ও জরুরি প্রতীক একসাথে দেখুন।
          </p>
        </Link>

        {categories.map((cat) => (
          <Link
            key={cat.slug}
            href={`/signs/${encodeURIComponent(cat.slug)}`}
            className="group flex flex-col justify-between gap-2 rounded-r-xl rounded-l-sm border border-zinc-200/80 border-l-2 border-l-[var(--accent-primary)] bg-zinc-400/5 p-5 transition-colors hover:bg-zinc-400/10 dark:border-zinc-800/80 dark:border-l-[var(--accent-primary)]"
          >
            <h2 className="text-base font-bold text-zinc-900 group-hover:text-[var(--accent-ink)] dark:text-zinc-100">
              {cat.name}
            </h2>
            <p className="text-xs leading-[1.75] text-zinc-600 dark:text-zinc-400 sm:text-sm">
              {cat.name} শ্রেণির সকল সচিত্র চিহ্ন ও ব্যবহারবিধি।
            </p>
          </Link>
        ))}
      </section>

      <EditorialSection article={signsArticle} />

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
          চিহ্ন ও প্রতীকের ব্যাখ্যাসমূহ{" "}
          <strong className="font-semibold text-zinc-900 dark:text-zinc-100">
            তথ্য প্রদানকারীগণ
          </strong>{" "}
          ও সম্পাদকীয় দলের মাধ্যমে বিআরটিএ (BRTA) ও আন্তর্জাতিক নিরাপত্তা
          মানদণ্ড অনুসারে যাচাই করা হয়।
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
