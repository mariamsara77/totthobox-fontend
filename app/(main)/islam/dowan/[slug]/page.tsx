import type { Metadata } from "next";
import { cache } from "react";
import { notFound } from "next/navigation";
import DowaShowClient from "./dowaShowClient";
import Disclaimer from "@/components/Disclaimer";
import ContributorsSection from "@/components/creators/ContributorsSection";
import ArticleStructuredData from "@/components/seo/ArticleStructuredData";
import { fetchApi } from "@/lib/api/fetcher";
import { getSlugsForPath } from "@/lib/api/slugs";
import { CACHE_TTL, CACHE_TAGS } from "@/lib/cache-config";
import { isThinContent, extractRecordText } from "@/lib/seo/word-count";

export const revalidate = 86400;
export const dynamicParams = true;

export async function generateStaticParams() {
  return await getSlugsForPath("/api/islam/dowan");
}

const getItem = cache(async function getItem(slug: string) {
  const json = await fetchApi<any>(`/api/islam/dowan/${slug}`, {
    revalidate: CACHE_TTL.STATIC_CONTENT,
    tags: [CACHE_TAGS.ISLAM_DOWAN, `islam-dowan:${slug}`],
  });

  return json?.success ? json.data : null;
});

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const data = await getItem(slug);

  if (!data) {
    return {
      title: "পৃষ্ঠা পাওয়া যায়নি | তথ্যবক্স",
      robots: { index: false, follow: false },
    };
  }

  const item = data.item;
  const cleanArabic = (item.arabic_text || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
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
  const isThin = isThinContent(extractRecordText(item, ["bangla_name", "arabic_text", "bangla_text", "bangla_meaning", "bangla_fojilot"]), 300);
  const title =
    (item.bangla_name || "").length > 40
      ? item.bangla_name
      : `${item.bangla_name} - অর্থ ও আমল | দোয়া`;
  const sourceDescription = cleanMeaning || cleanText || cleanFojilot;
  const descriptionText =
    sourceDescription ||
    `${item.bangla_name || slug} দোয়ার আরবি পাঠ, বাংলা উচ্চারণ, অর্থ ও আমলের তথ্য।`;
  const description =
    descriptionText.length > 160
      ? `${descriptionText.slice(0, 157).trimEnd()}...`
      : descriptionText;
  const canonical = `https://totthobox.com/islam/dowan/${encodeURIComponent(item.slug || slug)}`;
  const ogImage = item.first_media_url || "https://totthobox.com/og-image.png";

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
      ...(item.created_at ? { publishedTime: item.created_at } : {}),
      ...(item.updated_at ? { modifiedTime: item.updated_at } : {}),
      url: canonical,
      siteName: "Totthobox",
      images: [{ url: ogImage, alt: item.bangla_name || item.title }],
      locale: "bn_BD",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
    alternates: {
      canonical,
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
  const description =
    (item.meaning || item.fazilat || "")
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 160) || `${item.bangla_name || item.title} — দোয়া ও আমল।`;

  return (
    <>
      <ArticleStructuredData
        title={item.bangla_name || item.title}
        description={description}
        url={`https://totthobox.com/islam/dowan/${encodeURIComponent(item.slug || slug)}`}
        publishedTime={item.created_at}
        modifiedTime={item.updated_at}
        imageUrl={item.image_url}
        section="দোয়া সংগ্রহ"
        contributors={Array.isArray(data.creators) ? data.creators : []}
      />
      <DowaShowClient initialData={data} slug={slug} />
      <div className="mx-auto max-w-2xl space-y-4 px-4 sm:px-6 pb-8">
        <Disclaimer type="islamic" />
        <ContributorsSection
          creators={Array.isArray(data.creators) ? data.creators : []}
          updatedAt={item.updated_at}
        />
      </div>
    </>
  );
}
