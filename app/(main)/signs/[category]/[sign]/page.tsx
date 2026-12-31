import type { Metadata } from "next";
import { cache } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import SignShowClient, {
  type SignCategoryMeta,
  type SignCreator,
  type SignRecord,
} from "./signShowClient";
import ArticleStructuredData from "@/components/seo/ArticleStructuredData";
import BreadcrumbStructuredData from "@/components/seo/BreadcrumbStructuredData";
import RelatedLinksSection from "@/components/seo/RelatedLinksSection";
import AdSlot from "@/components/AdSlot";
import { fetchApi } from "@/lib/api/fetcher";
import { CACHE_TAGS } from "@/lib/cache-config";
import { countWords, getSignRobots } from "@/lib/seo/word-count";
import {
  buildMetaDescription,
  formatPageTitle,
  stripHtmlToText,
} from "@/lib/seo/metadata-helpers";
import { resolvePrimaryImage } from "@/lib/seo/image-seo";

export const revalidate = 1800;
export const dynamicParams = true;

const SITE_URL = "https://totthobox.com";

interface SignDetailResponse {
  success?: boolean;
  data?: {
    category?: SignCategoryMeta | null;
    item: SignRecord;
    creators?: SignCreator[];
    views?: number;
  };
}

interface SignListResponse {
  data?: {
    items?: Array<{
      id: number;
      name: string;
      slug: string;
      category?: { slug?: string | null } | null;
    }>;
  };
}

export async function generateStaticParams() {
  try {
    const res = await fetchApi<SignListResponse>("/api/signs/all", {
      revalidate: 1800,
      tags: [CACHE_TAGS.SIGNS],
    });
    const items = res?.data?.items || [];
    return items
      .filter((item) => item.slug && item.category?.slug)
      .map((item) => ({
        category: item.category?.slug || "all",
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
  const json = await fetchApi<SignDetailResponse>(
    `/api/signs/${encodeURIComponent(category)}/${encodeURIComponent(sign)}`,
    {
      revalidate: 1800,
      tags: [CACHE_TAGS.SIGNS, `signs:${category}:${sign}`],
    },
  );
  return json?.success && json.data?.item ? json.data : null;
});

async function getRelatedSigns(
  category: string,
  currentId: number,
): Promise<Array<{ name: string; slug: string }>> {
  const json = await fetchApi<SignListResponse>(
    `/api/signs/${encodeURIComponent(category)}`,
    {
      revalidate: 1800,
      tags: [CACHE_TAGS.SIGNS, `signs:${category}`],
    },
  );
  const list = Array.isArray(json?.data?.items) ? json.data.items : [];
  return list
    .filter((it) => it && it.id !== currentId && it.slug && it.name)
    .slice(0, 4);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category, sign } = await params;
  const data = await getItem(category, sign);

  if (!data) {
    return {
      title: "পৃষ্ঠা পাওয়া যায়নি",
      robots: { index: false, follow: false },
    };
  }

  const item = data.item;
  const cat = data.category;
  const cleanDescription = stripHtmlToText(
    item.description_plain || item.description || item.meaning || "",
  );
  const catLabel = cat?.name?.trim() || "ট্রাফিক সাইন";
  const rawTitle = item.name.trim();
  const title =
    rawTitle.length > 42
      ? rawTitle
      : formatPageTitle(
          catLabel.includes("ট্রাফিক")
            ? `${rawTitle} — ${catLabel}`
            : `${rawTitle} — ${catLabel} | চিহ্ন ও প্রতীক`,
        );
  const description = buildMetaDescription(
    cleanDescription,
    `${rawTitle} (${catLabel}) চিহ্নের সঠিক অর্থ, ব্যবহারবিধি ও ট্রাফিক নিয়ম জানুন তথ্যবক্সে।`,
    114,
    155,
  );
  const canonical = `${SITE_URL}/signs/${encodeURIComponent(category)}/${encodeURIComponent(sign)}`;
  const publishedTime = item.published_at || item.created_at || undefined;
  const modifiedTime = item.updated_at || undefined;
  const primaryImage = resolvePrimaryImage({
    html: item.description,
    imageUrl: item.image_url,
    firstMediaUrl: item.first_media_url,
    title: rawTitle,
    section: catLabel,
  });

  return {
    title,
    description,
    robots: getSignRobots(item),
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

export default async function SignShowPage({ params }: Props) {
  const { category, sign } = await params;
  const data = await getItem(category, sign);
  if (!data) notFound();

  const item = data.item;
  const relatedSigns = await getRelatedSigns(category, item.id);
  const plainDesc = stripHtmlToText(
    [
      item.description_plain || item.description || "",
      item.meaning || "",
      item.usage || "",
    ].join(" "),
  );
  const contentWords = countWords(`${item.name} ${plainDesc}`);
  const canonicalUrl = `${SITE_URL}/signs/${encodeURIComponent(category)}/${encodeURIComponent(sign)}`;
  const description = buildMetaDescription(
    plainDesc,
    `${item.name} ট্রাফিক সাইনের অর্থ ও ব্যবহার।`,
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

  return (
    <>
      <BreadcrumbStructuredData
        items={[
          { name: "হোম", item: SITE_URL },
          { name: "চিহ্ন ও প্রতীক", item: `${SITE_URL}/signs` },
          {
            name: data.category?.name || category,
            item: `${SITE_URL}/signs/${encodeURIComponent(category)}`,
          },
          {
            name: item.name,
            item: canonicalUrl,
          },
        ]}
      />
      <ArticleStructuredData
        title={item.name}
        description={description}
        url={canonicalUrl}
        publishedTime={publishedTime}
        modifiedTime={modifiedTime}
        imageUrl={
          resolvePrimaryImage({
            html: item.description,
            imageUrl: item.image_url,
            firstMediaUrl: item.first_media_url,
            title: item.name,
            section: data.category?.name || "ট্রাফিক সাইন",
          }).url
        }
        section={data.category?.name || "ট্রাফিক সাইন"}
        contributors={Array.isArray(data.creators) ? data.creators : []}
      />
      {faqSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
        />
      )}

      <SignShowClient
        initialData={data}
        categorySlug={category}
        signSlug={sign}
      />

      <div className="mx-auto w-full min-w-0 max-w-2xl space-y-4 overflow-x-clip px-4 pb-8 sm:px-6">
        <AdSlot
          pageType="article"
          contentWords={contentWords}
          slotId={process.env.NEXT_PUBLIC_ADSENSE_SLOT_ARTICLE}
          placement="after-article"
        />
        {relatedSigns.length > 0 && (
          <RelatedLinksSection
            title="সম্পর্কিত চিহ্ন ও প্রতীক"
            links={relatedSigns.map((rel) => ({
              label: rel.name,
              href: `/signs/${encodeURIComponent(category)}/${encodeURIComponent(rel.slug)}`,
            }))}
          />
        )}
        <RelatedLinksSection
          links={[
            { label: "চিহ্ন ও প্রতীক হাব", href: "/signs" },
            { label: "সকল ট্রাফিক সাইন", href: "/signs/all" },
            { label: "জরুরি সাইন", href: "/signs/emergency" },
            { label: "পুলিশ যোগাযোগ নম্বর", href: "/contact/police" },
            { label: "ফায়ার সার্ভিস নম্বর", href: "/contact/fire-service" },
          ]}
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
            তথ্য প্রদানকারীগণ
          </Link>
        </div>
      </div>
    </>
  );
}
