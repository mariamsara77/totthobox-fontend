import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import HistoryShowClient from "./HistoryShowClient";
import ContributorsSection from "@/components/creators/ContributorsSection";
import ArticleStructuredData from "@/components/seo/ArticleStructuredData";
import { getItemCreatorsServer } from "@/lib/api/creators";
import { fetchApi } from "@/lib/api/fetcher";
import { getSlugsForPath } from "@/lib/api/slugs";
import { CACHE_TTL, CACHE_TAGS } from "@/lib/cache-config";
import { isThinContent, extractRecordText } from "@/lib/seo/word-count";

export const revalidate = 86400;
export const dynamicParams = true;

export async function generateStaticParams() {
  return await getSlugsForPath("/api/history-bd");
}

type Props = {
  params: Promise<{ slug: string }>;
};

const getHistory = cache(async function getHistory(slug: string) {
  const json = await fetchApi<any>(`/api/history-bd/${slug}`, {
    revalidate: CACHE_TTL.STATIC_CONTENT,
    tags: [CACHE_TAGS.HISTORY, `history:${slug}`],
  });
  return json?.data || null;
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const item = await getHistory(slug);

  if (!item) {
    return {
      title: "স্থান পাওয়া যায়নি | তথ্যবক্স",
      robots: { index: false, follow: false },
    };
  }

  const cleanDescription = (item.description || "")
    .replace(/<[^>]+>/g, "")
    .replace(/\s+/g, " ")
    .trim();

  // Keep genuinely thin records (< 300 words) out of search until their existing source content is enriched.
  const isThin = isThinContent(extractRecordText(item), 300);

  const title = `${item.title} | বাংলাদেশের ঐতিহাসিক স্থান`;
  const contentDescription = extractRecordText(item)
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  const descriptionSource =
    cleanDescription ||
    contentDescription ||
    `${item.title} — বাংলাদেশের ইতিহাস ও ঐতিহাসিক স্থান সম্পর্কে বিস্তারিত তথ্য।`;
  const description =
    descriptionSource.length > 160
      ? `${descriptionSource.slice(0, 157).trimEnd()}...`
      : descriptionSource;

  const ogImage = item.image_url || "https://totthobox.com/og-image.png";

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: [{ url: ogImage, alt: item.title }],
      type: "article",
      ...(item.created_at ? { publishedTime: item.created_at } : {}),
      ...(item.updated_at ? { modifiedTime: item.updated_at } : {}),
      locale: "bn_BD",
      siteName: "Totthobox",
      url: `https://totthobox.com/bangladesh/history/${encodeURIComponent(item.slug)}`,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
    alternates: {
      canonical: `https://totthobox.com/bangladesh/history/${encodeURIComponent(item.slug)}`,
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

  const creators = await getItemCreatorsServer("history-bd", item.id);
  const plainDescription = (item.description || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  const description =
    plainDescription.slice(0, 160) ||
    `${item.title} — বাংলাদেশের ঐতিহাসিক স্থান ও ইতিহাস।`;

  return (
    <>
      <ArticleStructuredData
        title={item.title}
        description={description}
        url={`https://totthobox.com/bangladesh/history/${encodeURIComponent(item.slug || slug)}`}
        publishedTime={item.created_at}
        modifiedTime={item.updated_at}
        imageUrl={item.image_url}
        section="বাংলাদেশের ইতিহাস"
        contributors={creators}
      />
      <HistoryShowClient history={item} />
      <div className="mx-auto max-w-2xl px-4 sm:px-6 pb-8">
        <ContributorsSection creators={creators} updatedAt={item.updated_at} />
      </div>
    </>
  );
}
