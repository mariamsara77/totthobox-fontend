import type { Metadata } from "next";
import { cache } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import BasicIslamShowClient, {
  type BasicIslamCreator,
  type BasicIslamItem,
} from "./basicislamShowClient";
import Disclaimer from "@/components/Disclaimer";
import ContributorsSection from "@/components/creators/ContributorsSection";
import ArticleStructuredData from "@/components/seo/ArticleStructuredData";
import BreadcrumbStructuredData from "@/components/seo/BreadcrumbStructuredData";
import RelatedLinksSection from "@/components/seo/RelatedLinksSection";
import AdSlot from "@/components/AdSlot";
import { fetchApi } from "@/lib/api/fetcher";
import { getSlugsForPath } from "@/lib/api/slugs";
import { CACHE_TAGS } from "@/lib/cache-config";
import { countWords, isThinContent } from "@/lib/seo/word-count";
import {
  buildMetaDescription,
  formatPageTitle,
  stripHtmlToText,
} from "@/lib/seo/metadata-helpers";
import { resolvePrimaryImage } from "@/lib/seo/image-seo";

export const revalidate = 1800;
export const dynamicParams = true;

const SITE_URL = "https://totthobox.com";

const DEFAULT_ISLAMIC_SOURCES = [
  {
    name: "ইসলামিক ফাউন্ডেশন বাংলাদেশ",
    url: "https://islamicfoundation.gov.bd",
    note: "কুরআন, হাদিস ও ইসলামী গবেষণামূলক প্রকাশনার সরকারি উৎস।",
  },
  {
    name: "আল-কুরআন ও সহিহ হাদিস (সুনান ও সিহাহ সিত্তাহ রেফারেন্স)",
    url: "https://sunnah.com",
    note: "সহিহ বুখারী, সহিহ মুসলিম ও অন্যান্য স্বীকৃত হাদিস গ্রন্থের রেফারেন্স।",
  },
];

export async function generateStaticParams() {
  return await getSlugsForPath("/api/islam/basic");
}

interface BasicIslamApiResponse {
  success?: boolean;
  data?: {
    item: BasicIslamItem;
    creators: BasicIslamCreator[];
    views?: number;
  };
}

interface BasicIslamListResponse {
  data?: Array<{ id: number; title: string; slug: string }>;
}

function safeDecodeSlug(raw: string): string {
  try {
    return decodeURIComponent(raw).trim();
  } catch {
    return raw.trim();
  }
}

const getItem = cache(async function getItem(slug: string) {
  const decoded = safeDecodeSlug(slug);
  if (!decoded) return null;

  const json = await fetchApi<BasicIslamApiResponse>(
    `/api/islam/basic/${encodeURIComponent(decoded)}`,
    {
      revalidate: 1800,
      tags: [CACHE_TAGS.ISLAM_BASIC, `islam-basic:${decoded}`],
    },
  );

  return json?.success && json.data?.item ? json.data : null;
});

async function getRelatedItems(
  currentId: number,
): Promise<Array<{ id: number; title: string; slug: string }>> {
  const json = await fetchApi<BasicIslamListResponse>(
    "/api/islam/basic?page=1&per_page=12",
    {
      revalidate: 1800,
      tags: [CACHE_TAGS.ISLAM_BASIC],
    },
  );
  const list = Array.isArray(json?.data) ? json.data : [];
  return list
    .filter((it) => it && it.id !== currentId && it.slug && it.title)
    .slice(0, 4);
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const data = await getItem(slug);

  if (!data) {
    return {
      title: "পৃষ্ঠা পাওয়া যায়নি",
      robots: { index: false, follow: false },
    };
  }

  const item = data.item;
  const cleanDescription = stripHtmlToText(
    item.description_plain || item.description || "",
  );
  const isThin = isThinContent(`${item.title} ${cleanDescription}`, 300);
  const cleanTitle = item.title.trim();
  const title =
    cleanTitle.length > 40
      ? cleanTitle
      : formatPageTitle(`${cleanTitle} — ইসলামের মৌলিক জ্ঞান`);
  const description = buildMetaDescription(
    cleanDescription,
    `${cleanTitle} — ইসলামের মৌলিক জ্ঞান, ব্যাখ্যা ও প্রাসঙ্গিক তথ্য জানুন তথ্যবক্সে।`,
    114,
    155,
  );
  const canonical = `${SITE_URL}/islam/basic/${encodeURIComponent(item.slug || safeDecodeSlug(slug))}`;
  const publishedTime = item.published_at || item.created_at || undefined;
  const modifiedTime = item.updated_at || undefined;
  const primaryImage = resolvePrimaryImage({
    html: item.description,
    imageUrl: item.image_url,
    firstMediaUrl: item.first_media_url,
    title: cleanTitle,
    section: "ইসলামের মৌলিক জ্ঞান",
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
      type: "article",
      ...(publishedTime ? { publishedTime } : {}),
      ...(modifiedTime ? { modifiedTime } : {}),
      url: canonical,
      siteName: "Totthobox",
      images: [{ url: primaryImage.url, alt: primaryImage.alt }],
      locale: "bn_BD",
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

export default async function BasicIslamShowPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await getItem(slug);

  if (!data) notFound();

  const item = data.item;
  const relatedItems = await getRelatedItems(item.id);
  const cleanTitle = item.title.trim();
  const plainDescription = stripHtmlToText(
    item.description_plain || item.description || "",
  );
  const contentWords = countWords(`${cleanTitle} ${plainDescription}`);
  const canonicalUrl = `${SITE_URL}/islam/basic/${encodeURIComponent(item.slug || safeDecodeSlug(slug))}`;
  const description = buildMetaDescription(
    plainDescription,
    `${cleanTitle} — ইসলামের মৌলিক জ্ঞান।`,
    114,
    155,
  );
  const publishedTime = item.published_at || item.created_at || null;
  const modifiedTime = item.updated_at || null;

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

  const sources =
    Array.isArray(item.sources) && item.sources.length > 0
      ? item.sources
      : DEFAULT_ISLAMIC_SOURCES;

  return (
    <>
      <BreadcrumbStructuredData
        items={[
          { name: "হোম", item: SITE_URL },
          { name: "ইসলাম", item: `${SITE_URL}/islam/basic` },
          { name: "ইসলামের মৌলিক জ্ঞান", item: `${SITE_URL}/islam/basic` },
          { name: cleanTitle, item: canonicalUrl },
        ]}
      />
      <ArticleStructuredData
        title={cleanTitle}
        description={description}
        url={canonicalUrl}
        publishedTime={publishedTime}
        modifiedTime={modifiedTime}
        imageUrl={
          resolvePrimaryImage({
            html: item.description,
            imageUrl: item.image_url,
            firstMediaUrl: item.first_media_url,
            title: cleanTitle,
            section: "ইসলামের মৌলিক জ্ঞান",
          }).url
        }
        section="ইসলামের মৌলিক জ্ঞান"
        author={
          item.author_name?.trim() ? { name: item.author_name.trim() } : null
        }
        contributors={Array.isArray(data.creators) ? data.creators : []}
      />
      {faqSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
        />
      )}

      <BasicIslamShowClient initialData={data} slug={slug} />

      <div className="mx-auto w-full min-w-0 max-w-3xl space-y-5 overflow-x-clip px-4 pb-10 sm:px-6">
        <AdSlot
          pageType="article"
          contentWords={contentWords}
          slotId={process.env.NEXT_PUBLIC_ADSENSE_SLOT_ARTICLE}
          placement="after-article"
        />

        {relatedItems.length > 0 && (
          <RelatedLinksSection
            title="সম্পর্কিত ইসলামিক জ্ঞান"
            links={relatedItems.map((rel) => ({
              label: rel.title,
              href: `/islam/basic/${encodeURIComponent(rel.slug)}`,
            }))}
          />
        )}

        <RelatedLinksSection
          links={[
            { label: "ইসলামের মৌলিক জ্ঞান", href: "/islam/basic" },
            { label: "দৈনন্দিন দোয়া সংগ্রহ", href: "/islam/dowan" },
            { label: "বাংলা ক্যালেন্ডার", href: "/bangla/calendar" },
            { label: "ছুটির ক্যালেন্ডার", href: "/bangla/holiday" },
          ]}
        />

        <Disclaimer type="islamic" />

        <ContributorsSection
          creators={Array.isArray(data.creators) ? data.creators : []}
          author={
            item.author_name?.trim()
              ? {
                  name: item.author_name.trim(),
                  profession: item.author_bio?.trim() || null,
                }
              : null
          }
          reviewer={item.reviewer_name?.trim() || null}
          sources={sources}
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
