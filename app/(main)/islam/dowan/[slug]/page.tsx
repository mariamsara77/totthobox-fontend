import type { Metadata } from "next";
import { cache } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import DowaShowClient, { type DowaRecord } from "./dowaShowClient";
import Disclaimer from "@/components/Disclaimer";
import ContributorsSection from "@/components/creators/ContributorsSection";
import ArticleStructuredData from "@/components/seo/ArticleStructuredData";
import BreadcrumbStructuredData from "@/components/seo/BreadcrumbStructuredData";
import RelatedLinksSection from "@/components/seo/RelatedLinksSection";
import AdSlot from "@/components/AdSlot";
import { fetchApi } from "@/lib/api/fetcher";
import { getSlugsForPath } from "@/lib/api/slugs";
import { CACHE_TAGS } from "@/lib/cache-config";
import { countWords, getDowaRobots } from "@/lib/seo/word-count";
import {
  formatPageTitle,
  buildMetaDescription,
  stripHtmlToText,
} from "@/lib/seo/metadata-helpers";
import { resolvePrimaryImage } from "@/lib/seo/image-seo";

export const revalidate = 1800;
export const dynamicParams = true;

const SITE_URL = "https://totthobox.com";

const DEFAULT_DOWAN_SOURCES = [
  {
    name: "ইসলামিক ফাউন্ডেশন বাংলাদেশ",
    url: "https://islamicfoundation.gov.bd",
    note: "কুরআন, হাদিস ও মাসনুন দোয়া প্রকাশনার সরকারি উৎস।",
  },
  {
    name: "আল-কুরআন ও সহিহ হাদিস (হিসনুল মুসলিম / সিহাহ সিত্তাহ)",
    url: "https://sunnah.com",
    note: "প্রামাণ্য আরবি দোয়া ও হাদিস রেফারেন্স।",
  },
];

export async function generateStaticParams() {
  return await getSlugsForPath("/api/islam/dowan");
}

function safeDecodeSlug(raw: string): string {
  try {
    return decodeURIComponent(raw).trim();
  } catch {
    return raw.trim();
  }
}

interface DowaApiResponse {
  success?: boolean;
  data?: {
    item: DowaRecord;
    creators?: Array<{ id?: number; name: string; slug: string }>;
    views?: number;
    shareable_text: string;
  };
}

interface DowaListResponse {
  data?:
    | Array<{ id: number; slug: string; bangla_name?: string; title?: string }>
    | {
        items?: Array<{
          id: number;
          slug: string;
          bangla_name?: string;
          title?: string;
        }>;
      };
}

const getItem = cache(async function getItem(slug: string) {
  const decoded = safeDecodeSlug(slug);
  if (!decoded) return null;
  const json = await fetchApi<DowaApiResponse>(
    `/api/islam/dowan/${encodeURIComponent(decoded)}`,
    {
      revalidate: 1800,
      tags: [CACHE_TAGS.ISLAM_DOWAN, `islam-dowan:${decoded}`],
    },
  );

  return json?.success && json.data?.item ? json.data : null;
});

async function getRelatedDowan(
  currentId: number,
): Promise<Array<{ id: number; slug: string; bangla_name?: string; title?: string }>> {
  const json = await fetchApi<DowaListResponse>("/api/islam/dowan?page=1&per_page=12", {
    revalidate: 1800,
    tags: [CACHE_TAGS.ISLAM_DOWAN],
  });
  const list = Array.isArray(json?.data)
    ? json.data
    : Array.isArray(json?.data?.items)
      ? json.data.items
      : [];
  return list
    .filter((it) => it && it.id !== currentId && it.slug && (it.bangla_name || it.title))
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
  const cleanMeaning = (item.bangla_meaning || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  const cleanText = (item.bangla_text || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  const cleanFojilot = (item.bangla_fojilot || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  const robots = getDowaRobots(item);
  const rawName = (item.bangla_name || item.title || slug).trim();
  const title =
    rawName.length > 40
      ? rawName
      : formatPageTitle(`${rawName} - অর্থ ও আমল | দোয়া`);
  const description = buildMetaDescription(
    cleanMeaning || cleanText || cleanFojilot,
    `${rawName} দোয়ার আরবি পাঠ, বাংলা উচ্চারণ, অর্থ ও আমলের বিস্তারিত তথ্য জানুন তথ্যবক্সে।`,
    114,
    155,
  );
  const canonical = `${SITE_URL}/islam/dowan/${encodeURIComponent(item.slug || safeDecodeSlug(slug))}`;
  const primaryImage = resolvePrimaryImage({
    html: item.bangla_fojilot || item.bangla_meaning || "",
    imageUrl: item.image_url,
    firstMediaUrl: item.first_media_url,
    title: item.bangla_name || slug,
    section: "দোয়া সংগ্রহ",
  });

  return {
    title,
    description,
    robots,
    openGraph: {
      title,
      description,
      type: "article",
      ...(item.created_at ? { publishedTime: item.created_at } : {}),
      ...(item.updated_at ? { modifiedTime: item.updated_at } : {}),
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

export default async function DowaShowPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await getItem(slug);
  if (!data) notFound();

  const item = data.item;
  const relatedItems = await getRelatedDowan(item.id);
  const contentWords = countWords(
    stripHtmlToText(
      [
        item.bangla_name || item.title || "",
        item.arabic_text || "",
        item.bangla_text || "",
        item.bangla_meaning || "",
        item.bangla_fojilot || "",
      ].join(" "),
    ),
  );
  const description =
    (item.meaning || item.fazilat || item.bangla_meaning || "")
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 155) || `${item.bangla_name || item.title} — দোয়া ও আমল।`;

  return (
    <>
      <BreadcrumbStructuredData
        items={[
          { name: "হোম", item: SITE_URL },
          { name: "ইসলাম", item: `${SITE_URL}/islam/basic` },
          { name: "দোয়া সংগ্রহ", item: `${SITE_URL}/islam/dowan` },
          {
            name: item.bangla_name || item.title || slug,
            item: `${SITE_URL}/islam/dowan/${encodeURIComponent(item.slug || slug)}`,
          },
        ]}
      />
      <ArticleStructuredData
        title={item.bangla_name || item.title || slug}
        description={description}
        url={`https://totthobox.com/islam/dowan/${encodeURIComponent(item.slug || slug)}`}
        publishedTime={item.published_at || item.created_at}
        modifiedTime={item.updated_at}
        imageUrl={
          resolvePrimaryImage({
            html: item.bangla_fojilot || item.bangla_meaning || "",
            imageUrl: item.image_url,
            firstMediaUrl: item.first_media_url,
            title: item.bangla_name || item.title || slug,
            section: "দোয়া সংগ্রহ",
          }).url
        }
        section="দোয়া সংগ্রহ"
        contributors={Array.isArray(data.creators) ? data.creators : []}
      />
      <DowaShowClient initialData={data} slug={slug} />
      <div className="mx-auto max-w-2xl space-y-4 px-4 sm:px-6 pb-8">
        <AdSlot
          pageType="article"
          contentWords={contentWords}
          slotId={process.env.NEXT_PUBLIC_ADSENSE_SLOT_ARTICLE}
          placement="after-article"
        />
        {relatedItems.length > 0 && (
          <RelatedLinksSection
            title="সম্পর্কিত দোয়া ও আমল"
            links={relatedItems.map((rel) => ({
              label: rel.bangla_name || rel.title || rel.slug,
              href: `/islam/dowan/${encodeURIComponent(rel.slug)}`,
            }))}
          />
        )}
        <RelatedLinksSection
          links={[
            { label: "সকল দোয়া সংগ্রহ", href: "/islam/dowan" },
            { label: "ইসলামের মৌলিক জ্ঞান", href: "/islam/basic" },
            { label: "বাংলা ক্যালেন্ডার", href: "/bangla/calendar" },
            { label: "ছুটির ক্যালেন্ডার", href: "/bangla/holiday" },
          ]}
        />
        <Disclaimer type="islamic" />
        <ContributorsSection
          creators={Array.isArray(data.creators) ? data.creators : []}
          sources={DEFAULT_DOWAN_SOURCES}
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
