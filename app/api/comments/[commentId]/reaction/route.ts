export const dynamic = "force-dynamic";
export const revalidate = 0;

import { NextRequest } from "next/server";
import { proxyCommunityRequest } from "@/lib/server/community-proxy";

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ commentId: string }> },
) {
  const { commentId } = await context.params;
  return proxyCommunityRequest(
    request,
    `/comments/${encodeURIComponent(commentId)}/reaction`,
    { requireAuth: true },
  );
}
