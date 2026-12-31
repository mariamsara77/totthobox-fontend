import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, ShieldCheck } from "lucide-react";
import SignListClient from "./signListClient";
import EditorialSection from "@/components/EditorialSection";
import BreadcrumbStructuredData from "@/components/seo/BreadcrumbStructuredData";
import { signsArticle } from "@/lib/content/sections/signs";
import { fetchApi } from "@/lib/api/fetcher";
import { CACHE_TAGS } from "@/lib/cache-config";

export const revalidate = 1800;
export const dynamicParams = true;

const SITE_URL = "https://totthobox.com";

export async function generateStaticParams() {
  try {
    const cats = await fetchApi<any[]>("/api/sidebar/sign-categories", {
      revalidate: 1800,
      tags: [CACHE_TAGS.SIGNS],
    });
    const params = [{ category: "all" }];
    if (Array.isArray(cats)) {
      cats.forEach((c) => {
        if (c.slug) params.push({ category: c.slug });
      });
    }
    return params;
  } catch {
    return [{ category: "all" }];
  }
}

type Props = { params: Promise<{ category: string }> };

async function getSignCategoryData(categorySlug: string) {
  try {
    const json = await fetchApi<any>(`/api/signs/${categorySlug}`, {
      revalidate: 1800,
      tags: [CACHE_TAGS.SIGNS, `signs:${categorySlug}`],
    });
    return json?.success ? json.data : null;
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category } = await params;
  const isAll = category === "all";
  const data = await getSignCategoryData(category);
  if (!isAll && !data) {
    return {
      title: "ক্যাটাগরি পাওয়া যায়নি",
      robots: { index: false, follow: false },
    };
  }
  const catName = isAll
    ? "সকল ট্রাফিক সাইন ও রোড চিহ্ন"
    : data?.category?.name || category;

  return {
    title: isAll
      ? "সকল ট্রাফিক সাইন ও রোড চিহ্ন"
      : `${catName} | ট্রাফিক সাইন ও চিহ্ন নির্দেশিকা`,
    description: `বাংলাদেশের ${catName}-এর সচিত্র তালিকা। প্রতিটি সাইন বা চিহ্নের ছবি, নাম, সঠিক অর্থ ও ট্রাফিক আইন সম্পর্কিত বিস্তারিত নিয়ম জানুন।`,
    alternates: {
      canonical: `${SITE_URL}/signs/${encodeURIComponent(category)}`,
      languages: {
        "bn-BD": `${SITE_URL}/signs/${encodeURIComponent(category)}`,
        "x-default": `${SITE_URL}/signs/${encodeURIComponent(category)}`,
      },
    },
    openGraph: {
      title: `${catName} | ট্রাফিক সাইন ও রোড চিহ্ন নির্দেশিকা | তথ্যবক্স`,
      description: `বাংলাদেশের ${catName}-এর সচিত্র তালিকা ও অর্থসহ বিস্তারিত নিয়ম।`,
      url: `${SITE_URL}/signs/${encodeURIComponent(category)}`,
      siteName: "Totthobox",
      type: "website",
      locale: "bn_BD",
      images: [{ url: "https://totthobox.com/og-image.png", width: 1200, height: 630, alt: "Totthobox" }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${catName} | ট্রাফিক সাইন নির্দেশিকা | তথ্যবক্স`,
      description: `বাংলাদেশের ${catName}-এর সচিত্র তালিকা ও অর্থসহ বিস্তারিত নিয়ম।`,
      images: ["https://totthobox.com/og-image.png"],
    },
  };
}

export default async function SignListPage({ params }: Props) {
  const { category } = await params;
  const initialData = await getSignCategoryData(category);
  const isAll = category === "all";
  if (!isAll && !initialData) {
    notFound();
  }
  const catName = isAll
    ? "সকল ট্রাফিক সাইন"
    : initialData?.category?.name || category;
  const items: Array<{ name?: string; slug?: string; category?: { slug?: string } }> =
    Array.isArray(initialData?.items) ? initialData.items : [];
  const canonicalUrl = `${SITE_URL}/signs/${encodeURIComponent(category)}`;

  const collectionSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `${catName} — চিহ্ন ও প্রতীক`,
    url: canonicalUrl,
    inLanguage: "bn",
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: items.length,
      itemListElement: items
        .filter((it) => it?.slug && it?.name)
        .slice(0, 50)
        .map((it, idx) => ({
          "@type": "ListItem",
          position: idx + 1,
          name: it.name,
          url: `${SITE_URL}/signs/${encodeURIComponent(it.category?.slug || category)}/${encodeURIComponent(it.slug || "")}`,
        })),
    },
  };

  return (
    <div className="mx-auto w-full min-w-0 max-w-6xl space-y-8 overflow-x-clip px-3 py-6 sm:px-4 sm:py-8">
      <BreadcrumbStructuredData
        items={[
          { name: "হোম", item: SITE_URL },
          { name: "চিহ্ন ও প্রতীক", item: `${SITE_URL}/signs` },
          { name: catName, item: canonicalUrl },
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
        <Link href="/" className="hover:text-zinc-900 hover:underline dark:hover:text-zinc-100">
          হোম
        </Link>
        <ChevronRight className="size-3.5 shrink-0 opacity-60" aria-hidden="true" />
        <Link href="/signs" className="hover:text-zinc-900 hover:underline dark:hover:text-zinc-100">
          চিহ্ন ও প্রতীক
        </Link>
        <ChevronRight className="size-3.5 shrink-0 opacity-60" aria-hidden="true" />
        <span aria-current="page" className="font-medium text-zinc-900 dark:text-zinc-100">
          {catName}
        </span>
      </nav>

      <SignListClient categorySlug={category} initialData={initialData} />
      <EditorialSection article={signsArticle} />

      <aside
        aria-label="তথ্য যাচাইকরণ ও নীতিমালা"
        className="space-y-3 rounded-2xl border border-zinc-200/80 bg-zinc-400/5 p-5 dark:border-zinc-800/80"
      >
        <h2 className="flex items-center gap-2 text-base font-bold text-zinc-900 dark:text-zinc-100">
          <ShieldCheck className="size-5 shrink-0 text-[var(--accent-ink)]" aria-hidden="true" />
          <span>সম্পাদকীয় স্বচ্ছতা ও সংশোধন তথ্য</span>
        </h2>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-zinc-600 dark:text-zinc-400 sm:text-sm">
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
