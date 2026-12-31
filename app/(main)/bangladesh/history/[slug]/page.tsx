import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import Link from "next/link";
import HistoryShowClient, { type HistoryRecord } from "./HistoryShowClient";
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
  return await getSlugsForPath("/api/history-bd");
}

type Props = {
  params: Promise<{ slug: string }>;
};

interface HistoryApiResponse {
  data?: HistoryRecord | null;
}

interface HistoryListResponse {
  data?: Array<{ id: number; title: string; slug: string }>;
}

function safeDecodeSlug(raw: string): string {
  try {
    return decodeURIComponent(raw).trim();
  } catch {
    return raw.trim();
  }
}

const getHistory = cache(async function getHistory(
  slug: string,
): Promise<HistoryRecord | null> {
  const decoded = safeDecodeSlug(slug);
  if (!decoded) return null;

  const json = await fetchApi<HistoryApiResponse>(
    `/api/history-bd/${encodeURIComponent(decoded)}`,
    {
      revalidate: 1800,
      tags: [CACHE_TAGS.HISTORY, `history:${decoded}`],
    },
  );
  return json?.data || null;
});

async function getRelatedHistory(
  currentId: number,
): Promise<Array<{ id: number; title: string; slug: string }>> {
  const json = await fetchApi<HistoryListResponse>(
    "/api/history-bd?page=1&per_page=12",
    {
      revalidate: 1800,
      tags: ["history-bd-list"],
    },
  );
  const list = Array.isArray(json?.data) ? json.data : [];
  return list
    .filter((it) => it && it.id !== currentId && it.slug && it.title)
    .slice(0, 4);
}

function getCombinedText(item: HistoryRecord): string {
  return stripHtmlToText(
    [item.title, item.description ?? "", item.long_description ?? ""].join(" "),
  );
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const item = await getHistory(slug);

  if (!item) {
    return {
      title: "স্থান পাওয়া যায়নি",
      robots: { index: false, follow: false },
    };
  }

  const combinedText = getCombinedText(item);
  const isThin = isThinContent(combinedText, 300);
  const categoryLabel =
    item.type_label?.trim() || item.category?.name?.trim() || "বাংলাদেশের ইতিহাস";
  const cleanTitle = item.title.trim();
  const title =
    cleanTitle.length > 45
      ? cleanTitle
      : formatPageTitle(`${cleanTitle} — ${categoryLabel}`);
  const description = buildMetaDescription(
    stripHtmlToText(item.description || item.long_description || ""),
    `${cleanTitle} — ${categoryLabel} ও ঐতিহ্য সম্পর্কে বিস্তারিত তথ্য জানুন তথ্যবক্সে।`,
    114,
    155,
  );
  const canonical = `${SITE_URL}/bangladesh/history/${encodeURIComponent(item.slug || safeDecodeSlug(slug))}`;
  const publishedTime = item.published_at || item.created_at || undefined;
  const modifiedTime = item.updated_at || undefined;

  const primaryImage = resolvePrimaryImage({
    html: item.description || item.long_description,
    imageUrl: item.image_url,
    firstMediaUrl: item.first_media_url,
    title: cleanTitle,
    section: categoryLabel,
  });

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: [
        {
          url: primaryImage.url,
          width: 1200,
          height: 630,
          alt: primaryImage.alt,
        },
      ],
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
    robots: {
      index: !isThin,
      follow: true,
    },
  };
}

export default async function HistoryShowPage({ params }: Props) {
  const { slug } = await params;
  const item = await getHistory(slug);

  if (!item) {
    notFound();
  }

  const [creators, relatedItems] = await Promise.all([
    getItemCreatorsServer("history-bd", item.id),
    getRelatedHistory(item.id),
  ]);

  const combinedText = getCombinedText(item);
  const contentWords = countWords(combinedText);
  const cleanTitle = item.title.trim();
  const canonicalUrl = `${SITE_URL}/bangladesh/history/${encodeURIComponent(item.slug || safeDecodeSlug(slug))}`;
  const description = buildMetaDescription(
    stripHtmlToText(item.description || item.long_description || ""),
    `${cleanTitle} — বাংলাদেশের ঐতিহাসিক স্থান ও ইতিহাস।`,
    114,
    155,
  );
  const publishedTime = item.published_at || item.created_at || null;
  const modifiedTime = item.updated_at || null;

  const primaryImage = resolvePrimaryImage({
    html: item.description || item.long_description,
    imageUrl: item.image_url,
    firstMediaUrl: item.first_media_url,
    title: cleanTitle,
    section: "বাংলাদেশের ইতিহাস",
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
          { name: "ইতিহাস", item: `${SITE_URL}/bangladesh/history` },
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
        section="বাংলাদেশের ইতিহাস"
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

      <HistoryShowClient history={item} />

      <div className="mx-auto w-full min-w-0 max-w-3xl space-y-5 overflow-x-clip px-4 pb-10 sm:px-6">
        <AdSlot
          pageType="article"
          contentWords={contentWords}
          slotId={process.env.NEXT_PUBLIC_ADSENSE_SLOT_ARTICLE}
          placement="after-article"
        />

        {relatedItems.length > 0 && (
          <RelatedLinksSection
            title="সম্পর্কিত ইতিহাস"
            links={relatedItems.map((rel) => ({
              label: rel.title,
              href: `/bangladesh/history/${encodeURIComponent(rel.slug)}`,
            }))}
          />
        )}

        <RelatedLinksSection
          links={[
            { label: "বাংলাদেশ তথ্যকোষ", href: "/bangladesh" },
            { label: "বাংলাদেশের সকল ইতিহাস", href: "/bangladesh/history" },
            { label: "বাংলাদেশ পরিচিতি", href: "/bangladesh/introduction" },
            { label: "স্থাপনা ও প্রতিষ্ঠান", href: "/bangladesh/establishment" },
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
          <Link href="/authors" className="hover:text-[var(--accent-ink)] hover:underline">
            তথ্য প্রদানকারীগণ ও লেখকবৃন্দ
          </Link>
        </div>
      </div>
    </>
  );
}
