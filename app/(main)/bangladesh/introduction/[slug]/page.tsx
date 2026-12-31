import type { Metadata } from "next";
import { cache } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import IntroductionShowClient, { type IntroRecord } from "./IntroductionShowClient";
import ContributorsSection from "@/components/creators/ContributorsSection";
import ArticleStructuredData from "@/components/seo/ArticleStructuredData";
import BreadcrumbStructuredData from "@/components/seo/BreadcrumbStructuredData";
import RelatedLinksSection from "@/components/seo/RelatedLinksSection";
import AdSlot from "@/components/AdSlot";
import { getItemCreatorsServer } from "@/lib/api/creators";
import { fetchApi } from "@/lib/api/fetcher";
import { getSlugsForPath } from "@/lib/api/slugs";
import { CACHE_TTL, CACHE_TAGS } from "@/lib/cache-config";
import { countWords, isThinContent } from "@/lib/seo/word-count";
import {
  buildMetaDescription,
  formatPageTitle,
  stripHtmlToText,
} from "@/lib/seo/metadata-helpers";
import { resolvePrimaryImage } from "@/lib/seo/image-seo";

export const revalidate = 86400;
export const dynamicParams = true;

const SITE_URL = "https://totthobox.com";

export async function generateStaticParams() {
  return await getSlugsForPath("/api/intro-bd");
}

type Props = {
  params: Promise<{ slug: string }>;
};

interface IntroApiResponse {
  data?: IntroRecord | null;
}

interface IntroListResponse {
  data?: Record<string, IntroRecord[]>;
}

function safeDecodeSlug(raw: string): string {
  try {
    return decodeURIComponent(raw).trim();
  } catch {
    return raw.trim();
  }
}

const getIntro = cache(async function getIntro(
  slug: string,
): Promise<IntroRecord | null> {
  const decoded = safeDecodeSlug(slug);
  if (!decoded) return null;

  const json = await fetchApi<IntroApiResponse>(
    `/api/intro-bd/${encodeURIComponent(decoded)}`,
    {
      revalidate: CACHE_TTL.STATIC_CONTENT,
      tags: [CACHE_TAGS.INTRODUCTION, `introduction:${decoded}`],
    },
  );

  return json?.data ?? null;
});

async function getRelatedIntros(current: IntroRecord): Promise<IntroRecord[]> {
  const json = await fetchApi<IntroListResponse>("/api/intro-bd", {
    revalidate: 1800,
    tags: ["introduction-list"],
  });
  const grouped = json?.data ?? {};
  const all: IntroRecord[] = [];
  const seen = new Set<number>();

  for (const [cat, items] of Object.entries(grouped)) {
    if (!Array.isArray(items)) continue;
    for (const item of items) {
      if (!item || !item.slug || item.id === current.id || seen.has(item.id)) {
        continue;
      }
      seen.add(item.id);
      all.push({
        ...item,
        intro_category: item.intro_category?.trim() || cat.trim(),
      });
    }
  }

  const targetCat = current.intro_category?.trim().toLowerCase() || "";
  const sorted = [...all].sort((a, b) => {
    const aMatch =
      targetCat && a.intro_category?.trim().toLowerCase() === targetCat ? 1 : 0;
    const bMatch =
      targetCat && b.intro_category?.trim().toLowerCase() === targetCat ? 1 : 0;
    return bMatch - aMatch;
  });

  return sorted.slice(0, 4);
}

function getCombinedIntroText(intro: IntroRecord): string {
  return stripHtmlToText(
    [intro.title, intro.description ?? "", intro.long_description ?? ""].join(
      " ",
    ),
  );
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const intro = await getIntro(slug);

  if (!intro) {
    return {
      title: "তথ্য পাওয়া যায়নি",
      robots: { index: false, follow: false },
    };
  }

  const combinedText = getCombinedIntroText(intro);
  const isThin = isThinContent(combinedText, 300);
  const cleanTitle = intro.title.trim();
  const title =
    cleanTitle.length > 45
      ? cleanTitle
      : formatPageTitle(`${cleanTitle} — বাংলাদেশ পরিচিতি`);

  const cleanDesc = stripHtmlToText(
    intro.description || intro.long_description || "",
  );
  const description = buildMetaDescription(
    cleanDesc,
    `${cleanTitle} — বাংলাদেশের পরিচিতি, অবস্থান ও প্রাসঙ্গিক তথ্যের বিবরণ জানুন তথ্যবক্সে।`,
    120,
    155,
  );

  const canonicalSlug = encodeURIComponent(intro.slug || safeDecodeSlug(slug));
  const canonical = `${SITE_URL}/bangladesh/introduction/${canonicalSlug}`;
  const publishedTime = intro.published_at || intro.created_at || undefined;
  const modifiedTime = intro.updated_at || undefined;

  const primaryImage = resolvePrimaryImage({
    html: intro.description || intro.long_description,
    imageUrl: intro.image_url,
    title: cleanTitle,
    section: "বাংলাদেশ পরিচিতি",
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
      images: [{ url: primaryImage.url, alt: primaryImage.alt }],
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
  };
}

export default async function IntroductionShowPage({ params }: Props) {
  const { slug } = await params;
  const intro = await getIntro(slug);

  if (!intro) {
    notFound();
  }

  const [creators, relatedIntros] = await Promise.all([
    getItemCreatorsServer("intro-bd", intro.id),
    getRelatedIntros(intro),
  ]);

  const combinedText = getCombinedIntroText(intro);
  const contentWords = countWords(combinedText);
  const cleanTitle = intro.title.trim();
  const canonicalSlug = encodeURIComponent(intro.slug || safeDecodeSlug(slug));
  const canonicalUrl = `${SITE_URL}/bangladesh/introduction/${canonicalSlug}`;
  const description = buildMetaDescription(
    stripHtmlToText(intro.description || intro.long_description || ""),
    `${cleanTitle} — বাংলাদেশ পরিচিতি ও বিস্তারিত তথ্য।`,
    120,
    155,
  );
  const publishedTime = intro.published_at || intro.created_at || null;
  const modifiedTime = intro.updated_at || null;

  const primaryImage = resolvePrimaryImage({
    html: intro.description || intro.long_description,
    imageUrl: intro.image_url,
    title: cleanTitle,
    section: "বাংলাদেশ পরিচিতি",
  });

  const validFaqs = Array.isArray(intro.faq)
    ? intro.faq.filter((f) => f && f.question?.trim() && f.answer?.trim())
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
          {
            name: "বাংলাদেশ পরিচিতি",
            item: `${SITE_URL}/bangladesh/introduction`,
          },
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
        section="বাংলাদেশ পরিচিতি"
        author={
          intro.author_name?.trim()
            ? { name: intro.author_name.trim() }
            : null
        }
        contributors={creators}
      />
      {faqSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
        />
      )}

      <IntroductionShowClient intro={intro} />

      <div className="mx-auto w-full min-w-0 max-w-3xl space-y-6 overflow-x-clip px-4 pb-10 sm:px-6">
        <AdSlot
          pageType="article"
          contentWords={contentWords}
          slotId={process.env.NEXT_PUBLIC_ADSENSE_SLOT_ARTICLE}
          placement="after-article"
        />

        {/* Contextual Related Introduction Items */}
        {relatedIntros.length > 0 && (
          <section
            aria-labelledby="related-intros-heading"
            className="space-y-3 border-t border-zinc-200/80 pt-6 dark:border-zinc-800/80"
          >
            <div className="flex items-center justify-between gap-2">
              <h2
                id="related-intros-heading"
                className="text-lg font-bold text-zinc-900 dark:text-zinc-100"
              >
                সম্পর্কিত নিবন্ধ
              </h2>
              <Link
                href="/bangladesh/introduction"
                className="text-xs font-medium text-[var(--accent-ink)] hover:underline sm:text-sm"
              >
                সবগুলো দেখুন
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {relatedIntros.map((rel) => (
                <Link
                  key={rel.id}
                  href={`/bangladesh/introduction/${encodeURIComponent(rel.slug)}`}
                  className="group flex flex-col justify-between gap-2 rounded-r-xl rounded-l-sm border border-zinc-200/80 border-l-2 border-l-[var(--accent-primary)] bg-zinc-400/5 p-4 transition-colors hover:bg-zinc-400/10 dark:border-zinc-800/80 dark:border-l-[var(--accent-primary)]"
                >
                  <div className="space-y-1">
                    {rel.intro_category && (
                      <span className="text-xs font-medium text-[var(--accent-ink)]">
                        {rel.intro_category}
                      </span>
                    )}
                    <h3 className="line-clamp-2 text-sm font-bold text-zinc-900 transition-colors group-hover:text-[var(--accent-ink)] dark:text-zinc-100 sm:text-base">
                      {rel.title}
                    </h3>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-zinc-500 group-hover:text-[var(--accent-ink)] dark:text-zinc-400">
                    <span>পড়ুন</span>
                    <ArrowRight className="size-3.5" aria-hidden="true" />
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}

        <RelatedLinksSection
          links={[
            { label: "বাংলাদেশ তথ্যকোষ", href: "/bangladesh" },
            { label: "বাংলাদেশ পরিচিতি তালিকা", href: "/bangladesh/introduction" },
            { label: "বাংলাদেশের ইতিহাস", href: "/bangladesh/history" },
            { label: "বাংলাদেশের পর্যটন", href: "/bangladesh/tourism" },
            { label: "স্থাপনা ও প্রতিষ্ঠান", href: "/bangladesh/establishment" },
          ]}
        />

        <ContributorsSection
          creators={creators}
          author={
            intro.author_name?.trim()
              ? {
                  name: intro.author_name.trim(),
                  profession: intro.author_bio?.trim() || null,
                }
              : null
          }
          reviewer={intro.reviewer_name?.trim() || null}
          sources={intro.sources ?? null}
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
