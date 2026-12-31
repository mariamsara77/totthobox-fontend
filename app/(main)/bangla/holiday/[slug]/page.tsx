import { Metadata } from "next";
import { cache } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Home, Eye, ArrowLeft, ChevronDown, Share2 } from "lucide-react";
import InteractiveActions from "./InteractiveActions";
import MediaGallery from "@/components/MediaGallery";
import CommentSection from "@/components/comments/CommentSection";
import CreatorList from "@/components/creators/CreatorList";
import { ViewCounter } from "@/components/tracking/ViewCounter";
import ContributorsSection, {
  formatBanglaDate,
} from "@/components/creators/ContributorsSection";
import ArticleStructuredData from "@/components/seo/ArticleStructuredData";
import BreadcrumbStructuredData from "@/components/seo/BreadcrumbStructuredData";
import { getItemCreatorsServer } from "@/lib/api/creators";
import { COMMENTABLE_TYPES } from "@/config/commentables";
import { fetchApi } from "@/lib/api/fetcher";
import { getSlugsForPath } from "@/lib/api/slugs";
import { CACHE_TTL, CACHE_TAGS } from "@/lib/cache-config";
import { getRobotsForContent, extractRecordText } from "@/lib/seo/word-count";
import {
  formatPageTitle,
  buildMetaDescription,
} from "@/lib/seo/metadata-helpers";
import { resolvePrimaryImage, enhanceHtmlImages } from "@/lib/seo/image-seo";

export const revalidate = 86400;
export const dynamicParams = true;

export async function generateStaticParams() {
  return await getSlugsForPath("/api/holidays");
}

const getHolidayData = cache(async function getHolidayData(slug: string) {
  const json = await fetchApi<any>(`/api/holidays/${slug}`, {
    revalidate: CACHE_TTL.STATIC_CONTENT,
    tags: [CACHE_TAGS.HOLIDAY, `holiday:${slug}`],
  });

  if (!json || !json.success || !json.holiday) return null;

  return {
    holiday: json.holiday,
    seo: json.seo || {},
  };
});

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const data = await getHolidayData(slug);

  if (!data)
    return {
      title: "ছুটি পাওয়া যায়নি",
      robots: { index: false, follow: false },
    };

  const { holiday, seo } = data;
  const contentText = extractRecordText(holiday);
  const robots = getRobotsForContent(contentText, 300);

  const yearStr = holiday.date ? holiday.date.split("-")[0] : "";
  const yearBn = yearStr
    ? yearStr.replace(/\d/g, (d: string) => "০১২৩৪৫৬৭৮৯"[parseInt(d, 10)])
    : "";

  const title = formatPageTitle(
    seo.title ||
      `${holiday.title}${yearBn ? ` ${yearBn}` : ""} ছুটির তারিখ`,
  );

  const isOptional = holiday.type ? holiday.type.includes("ঐচ্ছিক") : false;
  const holidayTypeLabel = isOptional ? "ঐচ্ছিক ছুটি" : "সরকারি ছুটি";

  const description = buildMetaDescription(
    seo.description || holiday.details,
    `${holiday.title}${yearBn ? ` ${yearBn}` : ""} সালের ${holiday.date_formatted || ""} (${holiday.day_name_bn || ""}) তারিখে। এটি ${holidayTypeLabel} কি না এবং বিস্তারিত বিবরণ জানুন তথ্যবক্সে।`,
  );

  const primaryImage = resolvePrimaryImage({
    html: holiday.details,
    imageUrl: holiday.image_url,
    firstMediaUrl: holiday.first_media_url,
    title: holiday.title,
    section: "ছুটির ক্যালেন্ডার",
  });

  return {
    title,
    description,
    robots,
    alternates: {
      canonical: `https://totthobox.com/bangla/holiday/${encodeURIComponent(slug)}`,
    },
    openGraph: {
      title,
      description,
      url: `https://totthobox.com/bangla/holiday/${encodeURIComponent(slug)}`,
      siteName: "Totthobox",
      type: "article",
      ...(holiday.created_at ? { publishedTime: holiday.created_at } : {}),
      ...(holiday.updated_at ? { modifiedTime: holiday.updated_at } : {}),
      locale: "bn_BD",
      images: [
        {
          url: primaryImage.url,
          width: 1200,
          height: 630,
          alt: primaryImage.alt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [primaryImage.url],
    },
  };
}

export default async function HolidayShowPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await getHolidayData(slug);

  if (!data) {
    notFound();
  }

  const { holiday } = data;
  const creators = await getItemCreatorsServer("holidays", holiday.id);
  const formattedUpdatedAt = formatBanglaDate(holiday.updated_at);

  return (
    <div className="max-w-2xl mx-auto space-y-4 p-4 sm:p-6">
      <BreadcrumbStructuredData
        items={[
          { name: "হোম", item: "https://totthobox.com" },
          { name: "ছুটির ক্যালেন্ডার", item: "https://totthobox.com/bangla/holiday" },
          {
            name: holiday.title,
            item: `https://totthobox.com/bangla/holiday/${encodeURIComponent(slug)}`,
          },
        ]}
      />
      {holiday.date && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Event",
              name: holiday.title,
              startDate: holiday.date,
              endDate: holiday.date,
              eventStatus: "https://schema.org/EventScheduled",
              location: {
                "@type": "Country",
                name: "Bangladesh",
              },
              url: `https://totthobox.com/bangla/holiday/${encodeURIComponent(slug)}`,
            }),
          }}
        />
      )}
      <ArticleStructuredData
        title={holiday.title}
        description={`${holiday.title} — ${holiday.date_formatted || ""} (${holiday.day_name_bn || ""}) ছুটির বিবরণ।`}
        url={`https://totthobox.com/bangla/holiday/${encodeURIComponent(slug)}`}
        publishedTime={holiday.created_at}
        modifiedTime={holiday.updated_at}
        imageUrl={
          resolvePrimaryImage({
            html: holiday.details,
            imageUrl: holiday.image_url,
            firstMediaUrl: holiday.first_media_url,
            title: holiday.title,
            section: "ছুটির ক্যালেন্ডার",
          }).url
        }
        section="ছুটির ক্যালেন্ডার"
        contributors={creators}
      />
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm">
        <Link href="/" className="hover:underline">
          হোম
        </Link>
        <span>/</span>
        <Link href="/bangla/holiday" className="hover:underline">
          ছুটির ক্যালেন্ডার
        </Link>
        <span>/</span>
        <span className="opacity-70  truncate">{holiday.title}</span>
      </nav>

      {/* Header */}
      <header className="space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 space-y-2">
            {holiday.type && (
              <span className="inline-flex items-center rounded-md bg-zinc-400/10 px-2.5 py-1 text-xs  ">
                {holiday.type}
              </span>
            )}

            <h1 className="text-3xl font-bold tracking-tight">
              {holiday.title}
            </h1>

            {/* সরাসরি উত্তর (First sentence under H1 from API data only) */}
            <p className="text-sm sm:text-base font-medium text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 rounded-xl p-3.5 leading-relaxed">
              <strong>{holiday.title}</strong> {holiday.date_formatted || ""} রোজ <strong>{holiday.day_name_bn || ""}</strong> পালিত হবে এবং এটি একটি <strong>{holiday.type?.includes("ঐচ্ছিক") ? "ঐচ্ছিক" : "সরকারি"} ছুটি</strong> ({holiday.type || ""})।
            </p>

            {formattedUpdatedAt && (
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                সর্বশেষ হালনাগাদ: {formattedUpdatedAt}
              </p>
            )}

            <p className="text-sm ">ছুটির ক্যালেন্ডার · বিস্তারিত তথ্য</p>

            <div className="">
              {/* বাড়তি বাইরের div টি মুছে ফেলে সরাসরি এটি ব্যবহার করুন */}
              <div className="inline-flex items-center gap-2 rounded-xl bg-zinc-400/10 p-2 text-xs">
                <Eye className="w-3.5 h-3.5" />
                <ViewCounter
                  type="holiday"
                  slug={holiday.slug || slug}
                  initial={Number(holiday.views_count ?? 0)}
                />
              </div>
            </div>
          </div>

          {/* Creators */}
          <CreatorList type="holidays" id={holiday.id} />
        </div>
      </header>

      {/* Date Card */}
      <div className="flex gap-4 p-4 rounded-2xl bg-zinc-400/10 ">
        <div className="flex flex-col items-center justify-center size-15 rounded-xl bg-zinc-400/10 shrink-0">
          <span className="text-x uppercase font-bold">
            {holiday.month_short}
          </span>
          <span className="text-2xl font-bold leading-none">
            {holiday.day_numeric}
          </span>
        </div>

        <div className="space-y-">
          <p className="text-xs opacity-80">তারিখ ও বার</p>
          <p className="text-">{holiday.date_formatted}</p>
          <p className="text-xs ">{holiday.day_name_bn}</p>
        </div>
      </div>

      {/* Large Image / Media Gallery */}
      {(holiday.images?.length > 0 || holiday.image_url) && (
        <div className="rounded-xl overflow-hidden mb-6">
          <MediaGallery
            priority
            width={800}
            height={450}
            media={
              holiday.images && holiday.images.length > 0
                ? holiday.images.map((img: any) => ({
                    url: img.url,
                    caption: img.caption || holiday.title,
                  }))
                : [
                    {
                      url: holiday.image_url,
                      caption: holiday.title,
                    },
                  ]
            }
          />
        </div>
      )}

      {/* Details */}
      <section aria-labelledby="holiday-details-heading" className="space-y-4">
        <h2 id="holiday-details-heading" className="text-lg font-bold">
          বিস্তারিত বিবরণ
        </h2>

        {holiday.details ? (
          <div
            dangerouslySetInnerHTML={{
              __html: enhanceHtmlImages(
                holiday.details
                  .replace(/<h1(\b[^>]*)>/gi, "<h2$1>")
                  .replace(/<\/h1>/gi, "</h2>"),
                holiday.title,
              ),
            }}
          />
        ) : (
          <p>এই ছুটির দিন সম্পর্কে অতিরিক্ত কোনো তথ্য পাওয়া যায়নি।</p>
        )}
      </section>

      {/* Like / Dislike / Share */}
      <InteractiveActions
        holidayId={holiday.id}
        initialData={{
          reactions: holiday.reactions || {
            like_count: 0,
            dislike_count: 0,
            user_has_liked: false,
            user_has_disliked: false,
          },
          title: holiday.title,
          slug: holiday.slug,
        }}
      />

      {/* Back Button */}
      <div>
        <Link
          href="/bangla/holiday"
          className="inline-flex items-center gap-2 px-4 py-2 text-sm rounded-lg hover:underline"
        >
          <ArrowLeft className="size-4" />
          ছুটির ক্যালেন্ডারে ফিরে যান
        </Link>
      </div>

      {/* Related Calendar & Holiday Links */}
      <section
        aria-label="সংশ্লিষ্ট ক্যালেন্ডার পাতা"
        className="rounded-2xl bg-zinc-400/10 p-4 space-y-3"
      >
        <h2 className="text-base font-bold">সংশ্লিষ্ট ক্যালেন্ডার ও ছুটি</h2>
        <div className="flex flex-wrap gap-2 text-xs">
          <Link href="/bangla/holiday" className="rounded-lg border border-zinc-200 px-3 py-1.5 hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800">
            সকল ছুটির তালিকা
          </Link>
          <Link href="/bangla/calendar" className="rounded-lg border border-zinc-200 px-3 py-1.5 hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800">
            বাংলা ক্যালেন্ডার
          </Link>
          <Link href="/tools/age-calculator" className="rounded-lg border border-zinc-200 px-3 py-1.5 hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800">
            তারিখ ও বয়স ক্যালকুলেটর
          </Link>
        </div>
      </section>

      {holiday.id ? (
        <CommentSection type={COMMENTABLE_TYPES.HOLIDAY} id={holiday.id} />
      ) : null}

      <ContributorsSection
        creators={creators}
        updatedAt={holiday.updated_at}
      />
    </div>
  );
}
