import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";

import Link from "next/link";
import EstablishmentShowClient from "./EstablishmentShowClient";
import ContributorsSection from "@/components/creators/ContributorsSection";
import RelatedLinksSection from "@/components/seo/RelatedLinksSection";
import AdSlot from "@/components/AdSlot";
import { getItemCreatorsServer } from "@/lib/api/creators";
import type { Establishment } from "@/types/establishment";
import { fetchApi } from "@/lib/api/fetcher";
import { getSlugsForPath } from "@/lib/api/slugs";
import { CACHE_TAGS } from "@/lib/cache-config";
import { countWords, isThinContent, extractRecordText } from "@/lib/seo/word-count";
import { buildMetaDescription, stripHtmlToText } from "@/lib/seo/meta-description";
import { resolvePrimaryImage } from "@/lib/seo/image-seo";

export const revalidate = 1800;
export const dynamicParams = true;

export async function generateStaticParams() {
  return await getSlugsForPath("/api/establishment-bd");
}

type Props = {
  params: Promise<{
    slug: string;
  }>;
};

/*
|--------------------------------------------------------------------------
| Site configuration
|--------------------------------------------------------------------------
*/

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://totthobox.com";

const SITE_NAME = "Totthobox";

/*
|--------------------------------------------------------------------------
| Helpers
|--------------------------------------------------------------------------
*/

function createDescription(
  description: string | null | undefined,
  title: string,
  slug: string,
): string {
  const cleanDescription = stripHtmlToText(description || "");
  const fallback = `${title} সম্পর্কে বিস্তারিত তথ্য, ইতিহাস, স্থাপত্য, অবস্থান ও গুরুত্বপূর্ণ তথ্য জানুন তথ্যবক্সে।`;

  if (
    slug === "central-shaheed-minar" &&
    cleanDescription.startsWith("বাংলাদেশের সুপ্রিম কোর্ট")
  ) {
    return buildMetaDescription("", fallback);
  }

  return buildMetaDescription(cleanDescription, fallback);
}

interface EstablishmentApiResponse {
  data?: Establishment | null;
}

interface EstablishmentListResponse {
  data?: Array<{ id: number; title: string; slug: string }>;
}

function safeDecodeSlug(raw: string): string {
  try {
    return decodeURIComponent(raw).trim();
  } catch {
    return raw.trim();
  }
}

const getEstablishment = cache(
  async (slug: string): Promise<Establishment | null> => {
    const decoded = safeDecodeSlug(slug);
    if (!decoded) return null;

    const json = await fetchApi<EstablishmentApiResponse>(
      `/api/establishment-bd/${encodeURIComponent(decoded)}`,
      {
        revalidate: 1800,
        tags: [CACHE_TAGS.ESTABLISHMENT, `establishment:${decoded}`],
      },
    );

    return json?.data ?? null;
  },
);

async function getRelatedEstablishments(
  currentId: number,
): Promise<Array<{ id: number; title: string; slug: string }>> {
  const json = await fetchApi<EstablishmentListResponse>(
    "/api/establishment-bd?page=1&per_page=12",
    {
      revalidate: 1800,
      tags: ["establishment-bd-list"],
    },
  );
  const list = Array.isArray(json?.data) ? json.data : [];
  return list
    .filter((it) => it && it.id !== currentId && it.slug && it.title)
    .slice(0, 4);
}

/*
|--------------------------------------------------------------------------
| SEO Metadata
|--------------------------------------------------------------------------
*/

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;

  const item = await getEstablishment(slug);

  /*
  |--------------------------------------------------------------------------
  | 404 metadata
  |--------------------------------------------------------------------------
  */

  if (!item) {
    return {
      title: "স্থাপনা পাওয়া যায়নি",

      description:
        "অনুরোধ করা স্থাপনা বা প্রতিষ্ঠানটির তথ্য তথ্যবক্সে পাওয়া যায়নি। বাংলাদেশের অন্যান্য গুরুত্বপূর্ণ স্থাপনা ও প্রতিষ্ঠানের তালিকা দেখুন আমাদের ডিরেক্টরিতে।",

      robots: {
        index: false,
        follow: false,
        nocache: true,
      },
    };
  }

  /*
  |--------------------------------------------------------------------------
  | Page SEO
  |--------------------------------------------------------------------------
  */

  const title =
    item.title.length > 45
      ? item.title
      : `${item.title} | বাংলাদেশের স্থাপনা`;

  const description = createDescription(item.description, item.title, item.slug);

  const canonicalUrl = `${SITE_URL}/bangladesh/establishment/${encodeURIComponent(
    item.slug,
  )}`;

  const primaryImage = resolvePrimaryImage({
    html: item.description,
    imageUrl: item.image_url,
    title: item.title,
    section: "বাংলাদেশের স্থাপনা",
  });
  const imageUrl = primaryImage.url;

  return {
    /*
    |--------------------------------------------------------------------------
    | Title & description
    |--------------------------------------------------------------------------
    */

    title,

    description,

    /*
    |--------------------------------------------------------------------------
    | Canonical
    |--------------------------------------------------------------------------
    */

    alternates: {
      canonical: canonicalUrl,
      languages: {
        "bn-BD": canonicalUrl,
        "x-default": canonicalUrl,
      },
    },

    /*
    |--------------------------------------------------------------------------
    | Robots
    |--------------------------------------------------------------------------
    */

    robots: {
      index: !isThinContent(extractRecordText(item), 300),
      follow: true,

      googleBot: {
        index: !isThinContent(extractRecordText(item), 300),
        follow: true,
        "max-image-preview": "large",
        "max-video-preview": -1,
        "max-snippet": -1,
      },
    },

    /*
    |--------------------------------------------------------------------------
    | Open Graph
    |--------------------------------------------------------------------------
    */

    openGraph: {
      type: "article",

      ...(item.created_at ? { publishedTime: item.created_at } : {}),
      ...(item.updated_at ? { modifiedTime: item.updated_at } : {}),

      locale: "bn_BD",

      siteName: SITE_NAME,

      url: canonicalUrl,

      title,

      description,

      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: item.title,
        },
      ],
    },

    /*
    |--------------------------------------------------------------------------
    | Twitter / X
    |--------------------------------------------------------------------------
    */

    twitter: {
      card: imageUrl ? "summary_large_image" : "summary",

      title,

      description,

      ...(imageUrl
        ? {
            images: [imageUrl],
          }
        : {}),
    },

    /*
    |--------------------------------------------------------------------------
    | Article metadata
    |--------------------------------------------------------------------------
    */

    ...(item.created_at || item.updated_at
      ? {
          other: {
            ...(item.created_at
              ? {
                  "article:published_time": item.created_at,
                }
              : {}),

            ...(item.updated_at
              ? {
                  "article:modified_time": item.updated_at,
                }
              : {}),
          },
        }
      : {}),
  };
}

/*
|--------------------------------------------------------------------------
| Page
|--------------------------------------------------------------------------
*/

export default async function EstablishmentShowPage({ params }: Props) {
  const { slug } = await params;

  const item = await getEstablishment(slug);

  /*
  |--------------------------------------------------------------------------
  | 404
  |--------------------------------------------------------------------------
  */

  if (!item) {
    notFound();
  }

  const [creators, relatedItems] = await Promise.all([
    getItemCreatorsServer("establishment-bd", item.id),
    getRelatedEstablishments(item.id),
  ]);
  const validCreators = creators.filter((c) => c && c.name && c.slug);

  const canonicalUrl = `${SITE_URL}/bangladesh/establishment/${encodeURIComponent(
    item.slug,
  )}`;

  const imageUrl = resolvePrimaryImage({
    html: item.description,
    imageUrl: item.image_url,
    title: item.title,
    section: "বাংলাদেশের স্থাপনা",
  }).url;

  const contentWords = countWords(
    `${item.title} ${stripHtmlToText(item.description || "")} ${stripHtmlToText(item.long_description || "")}`,
  );
  const description = createDescription(item.description, item.title, item.slug);
  const validFaqs = Array.isArray(item.faq)
    ? item.faq.filter((f) => f && f.question?.trim() && f.answer?.trim())
    : [];
  const faqSchema =
    validFaqs.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: validFaqs.map((f) => ({
            "@type": "Question",
            name: f.question.trim(),
            acceptedAnswer: {
              "@type": "Answer",
              text: f.answer.trim(),
            },
          })),
        }
      : null;

  /*
  |--------------------------------------------------------------------------
  | Article Schema
  |--------------------------------------------------------------------------
  */

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",

    "@id": `${canonicalUrl}#article`,

    headline: item.title,

    description,

    url: canonicalUrl,

    inLanguage: "bn-BD",

    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": canonicalUrl,
    },

    author: {
      "@type": "Organization",
      name: SITE_NAME,
      url: SITE_URL,
    },

    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      url: SITE_URL,
      logo: {
        "@type": "ImageObject",
        url: `${SITE_URL}/og-image.png`,
      },
    },

    ...(validCreators.length > 0
      ? {
          contributor: validCreators.map((c) => ({
            "@type": "Person",
            name: c.name,
            url: `${SITE_URL}/users/${encodeURIComponent(c.slug)}`,
          })),
        }
      : {}),

    ...(imageUrl
      ? {
          image: {
            "@type": "ImageObject",
            url: imageUrl,
            width: 1200,
            height: 630,
          },
        }
      : {}),

    ...(item.created_at
      ? {
          datePublished: item.created_at,
        }
      : {}),

    ...(item.updated_at
      ? {
          dateModified: item.updated_at,
        }
      : {}),
  };

  /*
  |--------------------------------------------------------------------------
  | Breadcrumb Schema
  |--------------------------------------------------------------------------
  */

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",

    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "হোম",
        item: SITE_URL,
      },

      {
        "@type": "ListItem",
        position: 2,
        name: "বাংলাদেশ",
        item: `${SITE_URL}/bangladesh`,
      },

      {
        "@type": "ListItem",
        position: 3,
        name: "স্থাপনা ও প্রতিষ্ঠান",
        item: `${SITE_URL}/bangladesh/establishment`,
      },

      {
        "@type": "ListItem",
        position: 4,
        name: item.title,
        item: canonicalUrl,
      },
    ],
  };

  return (
    <>
      {/* Article structured data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(articleSchema),
        }}
      />

      {/* Breadcrumb structured data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbSchema),
        }}
      />

      {faqSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(faqSchema),
          }}
        />
      )}

      <EstablishmentShowClient establishment={item} />
      <div className="mx-auto w-full min-w-0 max-w-3xl space-y-5 overflow-x-clip px-4 sm:px-6 pb-10">
        <AdSlot
          pageType="article"
          contentWords={contentWords}
          slotId={process.env.NEXT_PUBLIC_ADSENSE_SLOT_ARTICLE}
          placement="after-article"
        />
        {relatedItems.length > 0 && (
          <RelatedLinksSection
            title="সম্পর্কিত স্থাপনা"
            links={relatedItems.map((rel) => ({
              label: rel.title,
              href: `/bangladesh/establishment/${encodeURIComponent(rel.slug)}`,
            }))}
          />
        )}
        <RelatedLinksSection
          links={[
            { label: "বাংলাদেশ তথ্যকোষ", href: "/bangladesh" },
            { label: "সকল স্থাপনা ও প্রতিষ্ঠান", href: "/bangladesh/establishment" },
            { label: "বাংলাদেশের ইতিহাস", href: "/bangladesh/history" },
            { label: "বাংলাদেশ পরিচিতি", href: "/bangladesh/introduction" },
            { label: "পর্যটন", href: "/bangladesh/tourism" },
          ]}
        />
        <ContributorsSection
          creators={creators}
          author={
            item.author_name?.trim()
              ? {
                  name: item.author_name.trim(),
                  profession: item.author_bio?.trim() || null,
                }
              : null
          }
          reviewer={item.reviewer_name?.trim() || null}
          sources={item.sources ?? null}
          publishedAt={item.published_at || item.created_at}
          updatedAt={item.updated_at}
        />
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 px-1 text-xs text-zinc-500 dark:text-zinc-400">
          <Link href="/about-us" className="hover:text-[var(--accent-ink)] hover:underline">
            আমাদের সম্পর্কে
          </Link>
          <Link href="/contact-us" className="hover:text-[var(--accent-ink)] hover:underline">
            যোগাযোগ ও সংশোধন
          </Link>
          <Link href="/privacy-policy" className="hover:text-[var(--accent-ink)] hover:underline">
            গোপনীয়তা নীতি
          </Link>
          <Link href="/authors" className="hover:text-[var(--accent-ink)] hover:underline">
            তথ্য প্রদানকারীগণ ও লেখকবৃন্দ
          </Link>
        </div>
      </div>
    </>
  );
}
