import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import Link from "next/link";
import PersonShowClient, { type PersonRecord } from "./PersonShowClient";
import ContributorsSection from "@/components/creators/ContributorsSection";
import ArticleStructuredData from "@/components/seo/ArticleStructuredData";
import BreadcrumbStructuredData from "@/components/seo/BreadcrumbStructuredData";
import RelatedLinksSection from "@/components/seo/RelatedLinksSection";
import PersonProfileCard, {
  type PersonProfileItem,
} from "@/components/PersonProfileCard";
import AdSlot from "@/components/AdSlot";
import { getItemCreatorsServer } from "@/lib/api/creators";
import { fetchApi } from "@/lib/api/fetcher";
import { getSlugsForPath } from "@/lib/api/slugs";
import { CACHE_TTL, CACHE_TAGS } from "@/lib/cache-config";
import { countWords, getPersonRobots } from "@/lib/seo/word-count";
import {
  formatPageTitle,
  buildMetaDescription,
  stripHtmlToText,
} from "@/lib/seo/metadata-helpers";
import { resolvePrimaryImage } from "@/lib/seo/image-seo";

export const revalidate = 86400;
export const dynamicParams = true;

const SITE_URL = "https://totthobox.com";

export async function generateStaticParams() {
  return await getSlugsForPath("/api/people");
}

type Props = {
  params: Promise<{ slug: string }>;
};

interface PersonApiResponse {
  data?: PersonRecord | null;
}

interface PeopleListResponse {
  data?: PersonProfileItem[];
}

function safeDecodeSlug(raw: string): string {
  try {
    return decodeURIComponent(raw).trim();
  } catch {
    return raw.trim();
  }
}

const getPerson = cache(async function getPerson(
  slug: string,
): Promise<PersonRecord | null> {
  const decoded = safeDecodeSlug(slug);
  if (!decoded) return null;

  const json = await fetchApi<PersonApiResponse>(
    `/api/people/${encodeURIComponent(decoded)}`,
    {
      revalidate: CACHE_TTL.STATIC_CONTENT,
      tags: [CACHE_TAGS.PUBLIC_FIGURE, `public-figure:${decoded}`],
    },
  );

  return json?.data ?? null;
});

async function getRelatedPeople(
  current: PersonRecord,
): Promise<PersonProfileItem[]> {
  const json = await fetchApi<PeopleListResponse>("/api/people?page=1&per_page=24", {
    revalidate: 1800,
    tags: ["people-list"],
  });
  const list = Array.isArray(json?.data) ? json.data : [];
  const currentCatIds = new Set((current.categories ?? []).map((c) => c.id));

  const candidates = list.filter((p) => p && p.id !== current.id && p.slug);
  const scored = candidates.map((person) => {
    const overlap = (person.categories ?? []).filter((c) =>
      currentCatIds.has(c.id),
    ).length;
    return { person, overlap };
  });

  scored.sort((a, b) => b.overlap - a.overlap);

  return scored.slice(0, 4).map(({ person }) => ({
    ...person,
    name: person.name.trim(),
    categories: person.categories
      ?.map((c) => ({ ...c, name: c.name.trim() }))
      .filter((c) => c.name.length > 0),
  }));
}

function getCombinedBioText(person: PersonRecord): string {
  const parts = [person.name, person.bio ?? "", person.long_description ?? ""];
  if (Array.isArray(person.histories)) {
    for (const h of person.histories) {
      if (h?.title) parts.push(h.title);
    }
  }
  return stripHtmlToText(parts.join(" "));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const person = await getPerson(slug);

  if (!person) {
    return {
      title: "প্রোফাইল পাওয়া যায়নি",
      robots: { index: false, follow: false },
    };
  }

  const cleanBio = stripHtmlToText(person.bio || person.long_description || "");
  const role = person.current_role?.title?.trim();
  const robots = getPersonRobots(person);

  const title =
    person.name.trim().length > 45
      ? person.name.trim()
      : formatPageTitle(`${person.name.trim()} — জীবনী ও পরিচিতি`);

  const fallbackDescription = role
    ? `${person.name.trim()}-এর ${role}, জীবনবৃত্তান্ত ও কর্মজীবনের বিস্তারিত তথ্য জানুন তথ্যবক্সে।`
    : `${person.name.trim()}-এর প্রোফাইল, জীবনী, অবদান ও কর্মজীবনের বিস্তারিত তথ্য জানুন তথ্যবক্সে।`;

  const description = buildMetaDescription(cleanBio, fallbackDescription, 120, 155);
  const canonicalSlug = encodeURIComponent(person.slug || safeDecodeSlug(slug));
  const canonical = `${SITE_URL}/bangladesh/public-figure/${canonicalSlug}`;
  const publishedTime = person.published_at || person.created_at || undefined;
  const modifiedTime = person.updated_at || undefined;

  const primaryImage = resolvePrimaryImage({
    html: person.bio || person.long_description,
    imageUrl: person.image_url,
    title: person.name,
    section: "বিশিষ্ট ব্যক্তিবর্গ",
  });

  return {
    title,
    description,
    robots,
    openGraph: {
      title,
      description,
      images: [{ url: primaryImage.url, alt: primaryImage.alt }],
      type: "profile",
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

export default async function PersonShowPage({ params }: Props) {
  const { slug } = await params;
  const person = await getPerson(slug);

  if (!person) {
    notFound();
  }

  const [creators, relatedPeople] = await Promise.all([
    getItemCreatorsServer("people", person.id),
    getRelatedPeople(person),
  ]);

  const combinedText = getCombinedBioText(person);
  const contentWords = countWords(combinedText);
  const cleanBio = stripHtmlToText(person.bio || person.long_description || "");
  const canonicalSlug = encodeURIComponent(person.slug || safeDecodeSlug(slug));
  const canonicalUrl = `${SITE_URL}/bangladesh/public-figure/${canonicalSlug}`;
  const description = buildMetaDescription(
    cleanBio,
    `${person.name.trim()} — বিশিষ্ট ব্যক্তিবর্গ ও জীবনী আর্কাইভ।`,
    120,
    155,
  );
  const publishedTime = person.published_at || person.created_at || null;
  const modifiedTime = person.updated_at || null;

  const primaryImage = resolvePrimaryImage({
    html: person.bio || person.long_description,
    imageUrl: person.image_url,
    title: person.name,
    section: "বিশিষ্ট ব্যক্তিবর্গ",
  });

  const validFaqs = Array.isArray(person.faq)
    ? person.faq.filter((f) => f && f.question?.trim() && f.answer?.trim())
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
            name: "বিশিষ্ট ব্যক্তিবর্গ",
            item: `${SITE_URL}/bangladesh/public-figure`,
          },
          {
            name: person.name.trim(),
            item: canonicalUrl,
          },
        ]}
      />
      <ArticleStructuredData
        title={person.name.trim()}
        description={description}
        url={canonicalUrl}
        publishedTime={publishedTime}
        modifiedTime={modifiedTime}
        imageUrl={primaryImage.url}
        section="বিশিষ্ট ব্যক্তিবর্গ"
        author={
          person.author_name?.trim()
            ? { name: person.author_name.trim() }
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

      <PersonShowClient person={person} />

      <div className="mx-auto w-full min-w-0 max-w-3xl space-y-6 overflow-x-clip px-4 pb-10 sm:px-6">
        <AdSlot
          pageType="article"
          contentWords={contentWords}
          slotId={process.env.NEXT_PUBLIC_ADSENSE_SLOT_ARTICLE}
          placement="after-article"
        />

        {/* Contextual Related Public Figures */}
        {relatedPeople.length > 0 && (
          <section
            aria-labelledby="related-people-heading"
            className="space-y-3 border-t border-zinc-200/80 pt-6 dark:border-zinc-800/80"
          >
            <div className="flex items-center justify-between gap-2">
              <h2
                id="related-people-heading"
                className="text-lg font-bold text-zinc-900 dark:text-zinc-100"
              >
                সম্পর্কিত ব্যক্তিত্ব
              </h2>
              <Link
                href="/bangladesh/public-figure"
                className="text-xs font-medium text-[var(--accent-ink)] hover:underline sm:text-sm"
              >
                সবগুলো দেখুন
              </Link>
            </div>
            <ul className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              {relatedPeople.map((rel) => (
                <li key={rel.id} className="h-full">
                  <PersonProfileCard person={rel} headingLevel="h3" />
                </li>
              ))}
            </ul>
          </section>
        )}

        <RelatedLinksSection
          links={[
            { label: "বাংলাদেশ তথ্যকোষ", href: "/bangladesh" },
            {
              label: "সকল বিশিষ্ট ব্যক্তিবর্গ",
              href: "/bangladesh/public-figure",
            },
            { label: "বাংলাদেশের ইতিহাস", href: "/bangladesh/history" },
            { label: "বাংলাদেশ পরিচিতি", href: "/bangladesh/introduction" },
            { label: "স্থাপনা ও প্রতিষ্ঠান", href: "/bangladesh/establishment" },
          ]}
        />

        <ContributorsSection
          creators={creators}
          author={
            person.author_name?.trim()
              ? {
                  name: person.author_name.trim(),
                  profession: person.author_bio?.trim() || null,
                }
              : null
          }
          reviewer={person.reviewer_name?.trim() || null}
          sources={person.sources ?? null}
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
