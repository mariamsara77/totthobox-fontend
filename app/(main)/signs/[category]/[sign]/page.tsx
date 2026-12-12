import type { Metadata } from "next";
import { cache } from "react";
import { notFound } from "next/navigation";
import SignShowClient from "./signShowClient";
import ArticleStructuredData from "@/components/seo/ArticleStructuredData";
import { fetchApi } from "@/lib/api/fetcher";
import { CACHE_TTL, CACHE_TAGS } from "@/lib/cache-config";
import { isThinContent, extractRecordText } from "@/lib/seo/word-count";

export const revalidate = 86400;
export const dynamicParams = true;

export async function generateStaticParams() {
  try {
    const res = await fetchApi<any>("/api/signs/all", {
      revalidate: CACHE_TTL.STATIC_CONTENT,
      tags: [CACHE_TAGS.SIGNS],
    });
    const items = res?.data?.items || [];
    return items
      .filter((item: any) => item.slug && item.category?.slug)
      .map((item: any) => ({
        category: item.category.slug,
        sign: item.slug,
      }));
  } catch {
    return [];
  }
}

type Props = {
  params: Promise<{ category: string; sign: string }>;
};

const getItem = cache(async function getItem(category: string, sign: string) {
  const json = await fetchApi<any>(`/api/signs/${category}/${sign}`, {
    revalidate: CACHE_TTL.STATIC_CONTENT,
    tags: [CACHE_TAGS.SIGNS, `signs:${category}:${sign}`],
  });
  return json?.success ? json.data : null;
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category, sign } = await params;
  const data = await getItem(category, sign);

  if (!data) {
    return {
      title: "পৃষ্ঠা পাওয়া যায়নি | তথ্যবক্স",
      robots: { index: false, follow: false },
    };
  }

  const item = data.item;
  const cat = data.category;
  const cleanDescription = (item.description_plain || item.description || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  const catLabel = cat.name || "ট্রাফিক সাইন";
  const title = catLabel.includes("ট্রাফিক")
    ? `${item.name} | ${catLabel}`
    : `${item.name} | ${catLabel} | ট্রাফিক সাইন`;
  const description = cleanDescription
    ? cleanDescription.length > 160
      ? `${cleanDescription.slice(0, 157).trimEnd()}...`
      : cleanDescription
    : `${item.name} ট্রাফিক সাইনের অর্থ ও ব্যবহার।`;
  const canonical = `https://totthobox.com/signs/${encodeURIComponent(category)}/${encodeURIComponent(sign)}`;
  const ogImage = item.first_media_url || "https://totthobox.com/og-image.png";

  const isThin = isThinContent(extractRecordText(item, ["name", "description_plain", "description"]), 300);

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
      images: [{ url: ogImage, alt: item.name }],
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

export default async function SignShowPage({ params }: Props) {
  const { category, sign } = await params;
  const data = await getItem(category, sign);
  if (!data) notFound();

  const item = data.item;
  const plainDesc = (item.description_plain || item.description || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  const description =
    plainDesc.slice(0, 160) || `${item.name} ট্রাফিক সাইনের অর্থ ও ব্যবহার।`;

  return (
    <>
      <ArticleStructuredData
        title={item.name}
        description={description}
        url={`https://totthobox.com/signs/${encodeURIComponent(category)}/${encodeURIComponent(sign)}`}
        publishedTime={item.created_at}
        modifiedTime={item.updated_at}
        imageUrl={item.first_media_url || item.image_url}
        section={data.category?.name || "ট্রাফিক সাইন"}
      />
      <SignShowClient
        initialData={data}
        categorySlug={category}
        signSlug={sign}
      />
    </>
  );
}
