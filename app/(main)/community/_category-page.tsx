import type { Metadata } from "next";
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
    <CommunityHubClient
      activeType={type}
      initialPosts={posts}
      initialMeta={meta}
      initialError={error}
    />
  );
}
