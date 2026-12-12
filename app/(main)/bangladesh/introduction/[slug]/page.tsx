import type { Metadata } from "next";
import { cache } from "react";
import { notFound } from "next/navigation";
import IntroductionShowClient from "./IntroductionShowClient";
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
  return await getSlugsForPath("/api/intro-bd");
}

type Props = {
  params: Promise<{ slug: string }>;
};

type IntroMeta = {
  id: number;
  title: string;
  slug: string;
  description?: string;
  intro_category?: string;
  image_url?: string;
  created_at?: string;
  updated_at?: string;
};

const getIntro = cache(async function getIntro(slug: string): Promise<IntroMeta | null> {
  const json = await fetchApi<any>(
    `/api/intro-bd/${encodeURIComponent(slug)}`,
    {
      revalidate: CACHE_TTL.STATIC_CONTENT,
      tags: [CACHE_TAGS.INTRODUCTION, `introduction:${slug}`],
    },
  );

  return json?.data ?? null;
});

function getPlainText(value?: string): string {
  return (value || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const intro = await getIntro(slug);

  if (!intro) {
    return {
      title: "তথ্য পাওয়া যায়নি | তথ্যবক্স",
      robots: { index: false, follow: false },
    };
  }

  const cleanDescription = getPlainText(intro.description);
  const contentDescription = extractRecordText(intro)
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  const isThin = isThinContent(extractRecordText(intro), 300);
  const title =
    intro.title.length > 45
      ? intro.title
      : `${intro.title} | বাংলাদেশের পরিচিতি`;
  const descriptionSource =
    cleanDescription ||
    contentDescription ||
    `${intro.title} — বাংলাদেশের পরিচিতি ও প্রাসঙ্গিক তথ্য।`;
  const description =
    descriptionSource.length > 160
      ? `${descriptionSource.slice(0, 157).trimEnd()}...`
      : descriptionSource;
  const canonical = `https://totthobox.com/bangladesh/introduction/${encodeURIComponent(intro.slug)}`;
  const ogImage = intro.image_url || "https://totthobox.com/og-image.png";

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
      images: [{ url: ogImage, alt: intro.title }],
      type: "article",
      ...(intro.created_at ? { publishedTime: intro.created_at } : {}),
      ...(intro.updated_at ? { modifiedTime: intro.updated_at } : {}),
      locale: "bn_BD",
      siteName: "Totthobox",
      url: canonical,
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

export default async function IntroductionShowPage({ params }: Props) {
  const { slug } = await params;
  const intro = await getIntro(slug);

  if (!intro) {
    notFound();
  }

  const creators = await getItemCreatorsServer("intro-bd", intro.id);
  const plainDescription = (intro.description || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  const description =
    plainDescription.slice(0, 160) ||
    `${intro.title} — বাংলাদেশের পরিচিতি ও বিস্তারিত তথ্য।`;

  return (
    <>
      <ArticleStructuredData
        title={intro.title}
        description={description}
        url={`https://totthobox.com/bangladesh/introduction/${encodeURIComponent(intro.slug || slug)}`}
        publishedTime={intro.created_at}
        modifiedTime={intro.updated_at}
        imageUrl={intro.image_url}
        section="বাংলাদেশের পরিচিতি"
        contributors={creators}
      />
      <IntroductionShowClient intro={intro} />
      <div className="mx-auto max-w-2xl px-4 sm:px-6 pb-8">
        <ContributorsSection creators={creators} updatedAt={intro.updated_at} />
      </div>
    </>
  );
}
