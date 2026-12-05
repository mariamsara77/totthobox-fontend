import type { Metadata } from "next";
import {
  buildCommunityCategoryMetadata,
  renderCommunityCategoryPage,
  type CommunityListingSearchParams,
} from "./_category-page";

export const dynamic = "force-dynamic";

interface CommunityPageProps {
  searchParams: Promise<CommunityListingSearchParams & { type?: string }>;
}

export async function generateMetadata({
  searchParams,
}: CommunityPageProps): Promise<Metadata> {
  return buildCommunityCategoryMetadata("all", await searchParams);
}

export default async function CommunityPage({
  searchParams,
}: CommunityPageProps) {
  return renderCommunityCategoryPage("all", await searchParams);
}
