import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import PersonShowClient from "./PersonShowClient";
import ContributorsSection from "@/components/creators/ContributorsSection";
import ArticleStructuredData from "@/components/seo/ArticleStructuredData";
import { getItemCreatorsServer } from "@/lib/api/creators";
import { fetchApi } from "@/lib/api/fetcher";
import { getSlugsForPath } from "@/lib/api/slugs";
import { CACHE_TTL, CACHE_TAGS } from "@/lib/cache-config";
import { isThinContent, extractRecordText } from "@/lib/seo/word-count";
import {
  formatPageTitle,
  buildMetaDescription,
  buildOgImageUrl,
} from "@/lib/seo/metadata-helpers";

export const revalidate = 86400;
export const dynamicParams = true;

export async function generateStaticParams() {
  return await getSlugsForPath("/api/people");
}

type Props = {
  params: Promise<{ slug: string }>;
};

type PersonMeta = {
  id: number;
  name: string;
  slug: string;
  bio?: string;
  image_url?: string;
  categories?: { id: number; name: string }[];
  current_role?: { title: string; from_year?: string | null } | null;
  histories?: { title: string; from_year?: string | null; to_year?: string | null }[];
  created_at?: string;
  updated_at?: string;
};

const getPerson = cache(async function getPerson(slug: string): Promise<PersonMeta | null> {
  const json = await fetchApi<any>(
    `/api/people/${encodeURIComponent(slug)}`,
    {
      revalidate: CACHE_TTL.STATIC_CONTENT,
      tags: [CACHE_TAGS.PUBLIC_FIGURE, `public-figure:${slug}`],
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
  const person = await getPerson(slug);

  if (!person) {
    return {
      title: "প্রোফাইল পাওয়া যায়নি | তথ্যবক্স",
      robots: { index: false, follow: false },
    };
  }

  const cleanBio = getPlainText(person.bio);
  const role = person.current_role?.title?.trim();
  const personText = extractRecordText(person, ["name", "bio"]) + " " + (person.histories || []).map((h) => h.title).join(" ");
  const isThin = isThinContent(personText, 300);

  const title = formatPageTitle(`${person.name} — প্রোফাইল আর্কাইভ`);
  const fallbackDescription = role
    ? `${person.name}-এর ${role} ও কর্মজীবনের বিস্তারিত তথ্য জানুন তথ্যবক্সে।`
    : `${person.name}-এর প্রোফাইল, পরিচিতি ও কর্মজীবনের বিস্তারিত তথ্য জানুন তথ্যবক্সে।`;
  const description = buildMetaDescription(cleanBio, fallbackDescription);
  const canonical = `https://totthobox.com/bangladesh/public-figure/${encodeURIComponent(person.slug)}`;
  const ogImage =
    person.image_url || buildOgImageUrl(person.name, "বিশিষ্ট ব্যক্তিত্ব");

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
      images: [{ url: ogImage, alt: person.name }],
      type: "profile",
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

export default async function PersonShowPage({ params }: Props) {
  const { slug } = await params;
  const person = await getPerson(slug);

  if (!person) {
    notFound();
  }

  const creators = await getItemCreatorsServer("people", person.id);
  const plainBio = (person.bio || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  const description =
    plainBio.slice(0, 160) ||
    `${person.name} — প্রোফাইল আর্কাইভ ও জীবনী।`;

  return (
    <>
      <ArticleStructuredData
        title={person.name}
        description={description}
        url={`https://totthobox.com/bangladesh/public-figure/${encodeURIComponent(person.slug || slug)}`}
        publishedTime={person.created_at}
        modifiedTime={person.updated_at}
        imageUrl={person.image_url}
        section="প্রোফাইল আর্কাইভ"
        contributors={creators}
      />
      <PersonShowClient person={person} />
      <div className="mx-auto max-w-2xl px-4 sm:px-6 pb-8">
        <ContributorsSection
          creators={creators}
          updatedAt={person.updated_at}
        />
      </div>
    </>
  );
}
