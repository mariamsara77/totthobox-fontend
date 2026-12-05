export const dynamic = "force-dynamic";
export const revalidate = 0;

import { NextRequest } from "next/server";
import { proxyCommunityRequest } from "@/lib/server/community-proxy";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ commentId: string }> },
) {
  const { commentId } = await context.params;
  return proxyCommunityRequest(
    request,
    `/comments/${encodeURIComponent(commentId)}`,
  );
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ commentId: string }> },
) {
  const { commentId } = await context.params;
  return proxyCommunityRequest(
    request,
    `/comments/${encodeURIComponent(commentId)}`,
    { requireAuth: true },
  );
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ commentId: string }> },
) {
  const { commentId } = await context.params;
  return proxyCommunityRequest(
    request,
    `/comments/${encodeURIComponent(commentId)}`,
    { requireAuth: true },
  );
}
