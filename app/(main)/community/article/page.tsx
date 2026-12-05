import type { Metadata } from "next";
import {
  buildCommunityCategoryMetadata,
  renderCommunityCategoryPage,
  type CommunityListingSearchParams,
} from "../_category-page";

export const dynamic = "force-dynamic";

interface CommunityArticlePageProps {
  searchParams: Promise<CommunityListingSearchParams>;
}

export async function generateMetadata({
  searchParams,
}: CommunityArticlePageProps): Promise<Metadata> {
  return buildCommunityCategoryMetadata("article", await searchParams);
}

export default async function CommunityArticlePage({
  searchParams,
}: CommunityArticlePageProps) {
  return renderCommunityCategoryPage("article", await searchParams);
}
