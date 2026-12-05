export const dynamic = "force-dynamic";
export const revalidate = 0;

import { NextRequest } from "next/server";
import { proxyCommunityRequest } from "@/lib/server/community-proxy";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ answer: string }> },
) {
  const { answer } = await context.params;
  return proxyCommunityRequest(
    request,
    `/community/answers/${encodeURIComponent(answer)}`,
    { requireAuth: true },
  );
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ answer: string }> },
) {
  const { answer } = await context.params;
  return proxyCommunityRequest(
    request,
    `/community/answers/${encodeURIComponent(answer)}`,
    { requireAuth: true },
  );
}
