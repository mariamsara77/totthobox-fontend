import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import CommunityHubClient from "@/components/community/CommunityHubClient";
import { fetchCommunityPostsServer } from "@/lib/server/community";
import type { CommunitySort, CommunityTypeFilter } from "@/types/community";

export interface CommunityListingSearchParams {
  search?: string;
  tag?: string;
  sort?: string;
  page?: string;
}

interface CategorySeoConfig {
  type: CommunityTypeFilter;
  title: string;
  description: string;
  canonical: string;
}

const CATEGORY_SEO: Record<CommunityTypeFilter, CategorySeoConfig> = {
  all: {
    type: "all",
    title: "কমিউনিটি হাব — আলোচনা ও অভিজ্ঞতা শেয়ার",
    description:
      "তথ্যবক্স কমিউনিটি হাবে প্রশ্ন করুন, সমাধান জানুন এবং দরকারি আর্টিকেল ও অভিজ্ঞতা সবার সাথে শেয়ার করুন।",
    canonical: "https://totthobox.com/community",
  },
  question: {
    type: "question",
    title: "প্রশ্নোত্তর — আলোচনা ও অভিজ্ঞতা শেয়ার",
    description:
      "তথ্যবক্স কমিউনিটিতে প্রশ্ন করুন, অন্যের প্রশ্নের উত্তর দিন এবং নির্ভরযোগ্য সমাধান খুঁজুন।",
    canonical: "https://totthobox.com/community/question",
  },
  article: {
    type: "article",
    title: "আর্টিকেল ও গাইড — আলোচনা ও অভিজ্ঞতা শেয়ার",
    description:
      "তথ্যবক্স কমিউনিটির নির্বাচিত আর্টিকেল, গাইড এবং ব্যবহারিক অভিজ্ঞতা পড়ুন।",
    canonical: "https://totthobox.com/community/article",
  },
};

export function buildCommunityCategoryMetadata(
  type: CommunityTypeFilter,
  sp: CommunityListingSearchParams,
): Metadata {
  const config = CATEGORY_SEO[type];
  const hasFilter = Boolean(
    sp.search?.trim() ||
      sp.tag?.trim() ||
      (sp.sort && sp.sort !== "latest"),
  );
  const pageNum = Math.max(1, Number(sp.page || 1) || 1);

  return {
    title: config.title,
    description: config.description,
    alternates: { canonical: config.canonical },
    ...(hasFilter || pageNum > 1
      ? { robots: { index: false, follow: true } }
      : {}),
    openGraph: {
      title: `${config.title} | Totthobox`,
      description: config.description,
      url: config.canonical,
      siteName: "Totthobox",
      type: "website",
      locale: "bn_BD",
      images: [{ url: "https://totthobox.com/og-image.png", width: 1200, height: 630, alt: "Totthobox" }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${config.title} | Totthobox`,
      description: config.description,
      images: ["https://totthobox.com/og-image.png"],
    },
  };
}

export async function renderCommunityCategoryPage(
  type: CommunityTypeFilter,
  sp: CommunityListingSearchParams,
) {
  const sort = (
    ["latest", "top", "unsolved"].includes(sp.sort || "") ? sp.sort : "latest"
  ) as CommunitySort;
  const page = Math.max(1, Number(sp.page || 1) || 1);
  const { posts, meta, error } = await fetchCommunityPostsServer({
    type,
    tag: sp.tag || undefined,
    search: sp.search || undefined,
    sort,
    page,
    per_page: 12,
  });

  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-2xl space-y-4 overflow-x-hidden px-3 py-6 sm:px-4 sm:py-8">
          <div className="h-24 animate-pulse rounded-2xl bg-zinc-400/10" />
          <div className="h-11 animate-pulse rounded-xl bg-zinc-400/10" />
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="animate-pulse space-y-3 rounded-2xl bg-zinc-400/10 p-5"
            >
              <div className="flex items-center gap-2">
                <div className="h-5 w-20 rounded-full bg-zinc-400/15" />
                <div className="h-5 w-16 rounded-full bg-zinc-400/10" />
              </div>
              <div className="h-5 w-4/5 rounded-md bg-zinc-400/15" />
              <div className="h-4 w-full rounded-md bg-zinc-400/10" />
              <div className="flex items-center justify-between pt-1">
                <div className="h-3 w-28 rounded-full bg-zinc-400/15" />
                <div className="h-3 w-20 rounded-full bg-zinc-400/10" />
              </div>
            </div>
          ))}
        </div>
      }
    >
      <CommunityHubClient
        activeType={type}
        initialPosts={posts}
        initialMeta={meta}
        initialError={error}
      />
      {type === "question" && (
        <section
          aria-labelledby="qa-how-it-works"
          className="mx-auto mt-8 max-w-2xl rounded-2xl border border-zinc-200/80 bg-[var(--surface-card)] p-5 sm:p-6 space-y-3 text-sm leading-7 text-zinc-700 dark:border-zinc-800/80 dark:text-zinc-300"
        >
          <h2
            id="qa-how-it-works"
            className="text-base sm:text-lg font-semibold text-zinc-900 dark:text-zinc-100"
          >
            প্রশ্নোত্তর বিভাগ কীভাবে কাজ করে?
          </h2>
          <p className="text-zinc-600 dark:text-zinc-400">
            তথ্যবক্স কমিউনিটির প্রশ্নোত্তর বিভাগে নিবন্ধিত সদস্যরা বাংলাদেশ, নাগরিক সেবা,
            প্রযুক্তি, শিক্ষা, জমি ও দৈনন্দিন সমস্যা নিয়ে স্পষ্ট প্রশ্ন করতে পারেন এবং
            অন্যান্য সদস্যরা সহায়ক উত্তর ও অভিজ্ঞতা শেয়ার করতে পারেন।
          </p>
          <ul className="list-disc space-y-1.5 pl-5 text-zinc-600 dark:text-zinc-400">
            <li>
              <strong>সহজ অংশগ্রহণ:</strong> যেকোনো প্রশ্ন পড়া যায় লগইন ছাড়াই; নতুন
              প্রশ্ন বা উত্তর জমা দিতে অ্যাকাউন্টে লগইন প্রয়োজন হয়।
            </li>
            <li>
              <strong>নীতিমালা ও মান:</strong> স্প্যাম, অপ্রাসঙ্গিক প্রচারণামূলক লিংক,
              কপিরাইট লঙ্ঘন ও আক্রমণাত্মক ভাষা নিষিদ্ধ। বিস্তারিত দেখুন{" "}
              <Link
                href="/community/guidelines"
                className="font-medium text-[var(--accent-ink)] underline"
              >
                কমিউনিটি নীতিমালা
              </Link>
              ।
            </li>
            <li>
              <strong>মডারেশন ও রিপোর্ট:</strong> প্রতিটি প্রশ্ন ও উত্তরের সাথে{" "}
              <strong>রিপোর্ট</strong> বাটন রয়েছে। যেকোনো পাঠক নীতিমালা-বহির্ভূত
              কনটেন্ট রিপোর্ট করতে বা{" "}
              <Link
                href="/contact-us"
                className="font-medium text-[var(--accent-ink)] underline"
              >
                যোগাযোগ পাতায়
              </Link>{" "}
              অভিযোগ জানাতে পারেন।
            </li>
          </ul>
        </section>
      )}
    </Suspense>
  );
}
