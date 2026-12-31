import type { Metadata } from "next";
import { cache } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import TourismShowClient, { type TourismRecord } from "./TourismShowClient";
import ContributorsSection from "@/components/creators/ContributorsSection";
import ArticleStructuredData from "@/components/seo/ArticleStructuredData";
import BreadcrumbStructuredData from "@/components/seo/BreadcrumbStructuredData";
import RelatedLinksSection from "@/components/seo/RelatedLinksSection";
import AdSlot from "@/components/AdSlot";
import { getItemCreatorsServer } from "@/lib/api/creators";
import { fetchApi } from "@/lib/api/fetcher";
import { getSlugsForPath } from "@/lib/api/slugs";
import { CACHE_TAGS } from "@/lib/cache-config";
import { countWords, isThinContent } from "@/lib/seo/word-count";
import { TOURISM_CANONICAL_OVERRIDES } from "@/config/duplicate-landmarks";
import {
  formatPageTitle,
  buildMetaDescription,
  stripHtmlToText,
} from "@/lib/seo/metadata-helpers";
import { resolvePrimaryImage } from "@/lib/seo/image-seo";

export const revalidate = 1800;
export const dynamicParams = true;

const SITE_URL = "https://totthobox.com";

export async function generateStaticParams() {
  return await getSlugsForPath("/api/tourism-bd");
}

type Props = {
  params: Promise<{ slug: string }>;
};

interface TourismApiResponse {
  data?: TourismRecord | null;
}

interface TourismListResponse {
  data?: TourismRecord[];
}

function safeDecodeSlug(raw: string): string {
  try {
    return decodeURIComponent(raw).trim();
  } catch {
    return raw.trim();
  }
}

const getTourism = cache(async function getTourism(
  slug: string,
): Promise<TourismRecord | null> {
  const decoded = safeDecodeSlug(slug);
  if (!decoded) return null;

  const json = await fetchApi<TourismApiResponse>(
    `/api/tourism-bd/${encodeURIComponent(decoded)}`,
    {
      revalidate: 1800,
      tags: [CACHE_TAGS.TOURISM, `tourism:${decoded}`],
    },
  );

  return json?.data ?? null;
});

async function getRelatedTourism(currentId: number): Promise<TourismRecord[]> {
  const json = await fetchApi<TourismListResponse>(
    "/api/tourism-bd?page=1&per_page=12",
    {
      revalidate: 1800,
      tags: ["tourism-list"],
    },
  );
  const list = Array.isArray(json?.data) ? json.data : [];
  return list
    .filter((item) => item && item.id !== currentId && item.slug && item.title)
    .slice(0, 4);
}

function getCombinedTourismText(item: TourismRecord): string {
  return stripHtmlToText(
    [
      item.title,
      item.description ?? "",
      item.how_to_go ?? "",
      item.best_time ?? "",
    ].join(" "),
  );
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const item = await getTourism(slug);

  if (!item) {
    return {
      title: "স্থান পাওয়া যায়নি",
      robots: { index: false, follow: false },
    };
  }

  const combinedText = getCombinedTourismText(item);
  const isThin = isThinContent(combinedText, 300);
  const cleanTitle = item.title.trim();
  const title =
    cleanTitle.length > 45
      ? cleanTitle
      : formatPageTitle(`${cleanTitle} — ভ্রমণ ও পর্যটন তথ্য`);
  const description = buildMetaDescription(
    stripHtmlToText(item.description || combinedText),
    `${cleanTitle} — বাংলাদেশের পর্যটন কেন্দ্র, অবস্থান, কীভাবে যাবেন ও ভ্রমণের সেরা সময় জানুন তথ্যবক্সে।`,
    120,
    155,
  );
  const canonicalPath =
    TOURISM_CANONICAL_OVERRIDES[item.slug] ||
    `/bangladesh/tourism/${encodeURIComponent(item.slug || safeDecodeSlug(slug))}`;
  const canonical = `${SITE_URL}${canonicalPath}`;
  const publishedTime = item.published_at || item.created_at || undefined;
  const modifiedTime = item.updated_at || undefined;

  const primaryImage = resolvePrimaryImage({
    html: item.description,
    imageUrl: item.image_url,
    title: cleanTitle,
    section: "বাংলাদেশের পর্যটন",
  });

  return {
    title,
    description,
    robots: {
      index: !isThin,
      follow: true,
    },
    openGraph: {
      title,
      description,
      images: [{ url: primaryImage.url, alt: primaryImage.alt }],
      type: "article",
      ...(publishedTime ? { publishedTime } : {}),
      ...(modifiedTime ? { modifiedTime } : {}),
      locale: "bn_BD",
      siteName: "Totthobox",
      url: canonical,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [primaryImage.url],
    },
    alternates: {
      canonical,
      languages: {
        "bn-BD": canonical,
        "x-default": canonical,
      },
    },
  };
}

export default async function TourismShowPage({ params }: Props) {
  const { slug } = await params;
  const item = await getTourism(slug);

  if (!item) {
    notFound();
  }

  const [creators, relatedItems] = await Promise.all([
    getItemCreatorsServer("tourism-bd", item.id),
    getRelatedTourism(item.id),
  ]);

  const combinedText = getCombinedTourismText(item);
  const contentWords = countWords(combinedText);
  const cleanTitle = item.title.trim();
  const canonicalPath =
    TOURISM_CANONICAL_OVERRIDES[item.slug] ||
    `/bangladesh/tourism/${encodeURIComponent(item.slug || safeDecodeSlug(slug))}`;
  const canonicalUrl = `${SITE_URL}${canonicalPath}`;
  const description = buildMetaDescription(
    stripHtmlToText(item.description || combinedText),
    `${cleanTitle} — বাংলাদেশের পর্যটন কেন্দ্র, অবস্থান ও দর্শনীয় তথ্য।`,
    120,
    155,
  );
  const publishedTime = item.published_at || item.created_at || null;
  const modifiedTime = item.updated_at || null;

  const primaryImage = resolvePrimaryImage({
    html: item.description,
    imageUrl: item.image_url,
    title: cleanTitle,
    section: "বাংলাদেশের পর্যটন",
  });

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

  return (
    <>
      <BreadcrumbStructuredData
        items={[
          { name: "হোম", item: SITE_URL },
          { name: "বাংলাদেশ", item: `${SITE_URL}/bangladesh` },
          { name: "পর্যটন", item: `${SITE_URL}/bangladesh/tourism` },
          {
            name: cleanTitle,
            item: canonicalUrl,
          },
        ]}
      />
      <ArticleStructuredData
        title={cleanTitle}
        description={description}
        url={canonicalUrl}
        publishedTime={publishedTime}
        modifiedTime={modifiedTime}
        imageUrl={primaryImage.url}
        section="বাংলাদেশের পর্যটন"
        author={
          item.author_name?.trim() ? { name: item.author_name.trim() } : null
        }
        contributors={creators}
      />
      {faqSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
        />
      )}

      <TourismShowClient tourism={item} />

      <div className="mx-auto w-full min-w-0 max-w-3xl space-y-5 overflow-x-clip px-4 pb-10 sm:px-6">
        <AdSlot
          pageType="article"
          contentWords={contentWords}
          slotId={process.env.NEXT_PUBLIC_ADSENSE_SLOT_ARTICLE}
          placement="after-article"
        />

        {relatedItems.length > 0 && (
          <RelatedLinksSection
            title="সম্পর্কিত তথ্য"
            links={relatedItems.map((rel) => ({
              label: rel.title,
              href: `/bangladesh/tourism/${encodeURIComponent(rel.slug)}`,
            }))}
          />
        )}

        <RelatedLinksSection
          links={[
            { label: "বাংলাদেশ তথ্যকোষ", href: "/bangladesh" },
            { label: "সকল পর্যটন স্থান", href: "/bangladesh/tourism" },
            { label: "বাংলাদেশের ইতিহাস", href: "/bangladesh/history" },
            { label: "বাংলাদেশ পরিচিতি", href: "/bangladesh/introduction" },
            { label: "স্থাপনা ও প্রতিষ্ঠান", href: "/bangladesh/establishment" },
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
          publishedAt={publishedTime}
          updatedAt={modifiedTime}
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
          <Link href="/disclaimer" className="hover:text-[var(--accent-ink)] hover:underline">
            দাবিত্যাগ
          </Link>
          <Link href="/authors" className="hover:text-[var(--accent-ink)] hover:underline">
            তথ্য প্রদানকারীগণ ও লেখকবৃন্দ
          </Link>
        </div>
      </div>
    </>
  );
}
