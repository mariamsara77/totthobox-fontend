import type { Metadata } from "next";
import {
  buildCommunityCategoryMetadata,
  renderCommunityCategoryPage,
  type CommunityListingSearchParams,
} from "../_category-page";

export const dynamic = "force-dynamic";

interface CommunityQuestionPageProps {
  searchParams: Promise<CommunityListingSearchParams>;
}

export async function generateMetadata({
  searchParams,
}: CommunityQuestionPageProps): Promise<Metadata> {
  return buildCommunityCategoryMetadata("question", await searchParams);
}

export default async function CommunityQuestionPage({
  searchParams,
}: CommunityQuestionPageProps) {
  return renderCommunityCategoryPage("question", await searchParams);
}
