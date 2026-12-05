export const dynamic = "force-dynamic";
export const revalidate = 0;

import { NextRequest } from "next/server";
import { proxyCommunityRequest } from "@/lib/server/community-proxy";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  return proxyCommunityRequest(
    request,
    `/community/my/posts/${encodeURIComponent(id)}`,
    { requireAuth: true },
  );
}
