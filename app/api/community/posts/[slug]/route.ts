export const dynamic = "force-dynamic";
export const revalidate = 0;

import { NextRequest } from "next/server";
import { proxyCommunityRequest } from "@/lib/server/community-proxy";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug } = await context.params;
  return proxyCommunityRequest(
    request,
    `/community/posts/${encodeURIComponent(slug)}`,
    { includeSearch: true },
  );
}

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug } = await context.params;
  return proxyCommunityRequest(
    request,
    `/community/posts/${encodeURIComponent(slug)}`,
    { requireAuth: true },
  );
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug } = await context.params;
  return proxyCommunityRequest(
    request,
    `/community/posts/${encodeURIComponent(slug)}`,
    { requireAuth: true },
  );
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug } = await context.params;
  return proxyCommunityRequest(
    request,
    `/community/posts/${encodeURIComponent(slug)}`,
    { requireAuth: true },
  );
}
