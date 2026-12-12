import type { Metadata } from "next";
import { cache } from "react";
import { notFound } from "next/navigation";
import BasicIslamShowClient from "./basicislamShowClient";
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
  return await getSlugsForPath("/api/islam/basic");
}

const getItem = cache(async function getItem(slug: string) {
  const json = await fetchApi<any>(`/api/islam/basic/${slug}`, {
    revalidate: CACHE_TTL.STATIC_CONTENT,
    tags: [CACHE_TAGS.ISLAM_BASIC, `islam-basic:${slug}`],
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
  const cleanDescription = (item.description_plain || item.description || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  const isThin = isThinContent(extractRecordText(item), 300);
  const title =
    item.title.length > 40
      ? item.title
      : `${item.title} | ইসলামের মৌলিক জ্ঞান`;
  const descriptionSource =
    cleanDescription ||
    `${item.title} — ইসলামের মৌলিক জ্ঞান, ব্যাখ্যা ও প্রাসঙ্গিক তথ্য।`;
  const description =
    descriptionSource.length > 160
      ? `${descriptionSource.slice(0, 157).trimEnd()}...`
      : descriptionSource;
  const canonical = `https://totthobox.com/islam/basic/${encodeURIComponent(item.slug || slug)}`;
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
      images: [{ url: ogImage, alt: item.title }],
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

export default async function BasicIslamShowPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await getItem(slug);

  if (!data) notFound();

  const item = data.item;
  const plainDescription = (item.description_plain || item.description || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  const description =
    plainDescription.slice(0, 160) ||
    `${item.title} — ইসলামের মৌলিক জ্ঞান।`;

  return (
    <>
      <ArticleStructuredData
        title={item.title}
        description={description}
        url={`https://totthobox.com/islam/basic/${encodeURIComponent(item.slug || slug)}`}
        publishedTime={item.created_at}
        modifiedTime={item.updated_at}
        imageUrl={item.image_url}
        section="ইসলামের মৌলিক জ্ঞান"
        contributors={Array.isArray(data.creators) ? data.creators : []}
      />
      <BasicIslamShowClient initialData={data} slug={slug} />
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
