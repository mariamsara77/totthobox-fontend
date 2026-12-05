export const dynamic = "force-dynamic";
export const revalidate = 0;

import { NextRequest } from "next/server";
import { proxyCommunityRequest } from "@/lib/server/community-proxy";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ slug: string; answer: string }> },
) {
  const { slug, answer } = await context.params;
  return proxyCommunityRequest(
    request,
    `/community/posts/${encodeURIComponent(slug)}/accept-answer/${encodeURIComponent(answer)}`,
    { requireAuth: true },
  );
}
