export const dynamic = "force-dynamic";
export const revalidate = 0;

import { NextRequest } from "next/server";
import { proxyCommunityRequest } from "@/lib/server/community-proxy";

export async function GET(request: NextRequest) {
  return proxyCommunityRequest(request, "/editor/images", {
    requireAuth: true,
    includeSearch: true,
  });
}

export async function POST(request: NextRequest) {
  return proxyCommunityRequest(request, "/editor/images", {
    requireAuth: true,
  });
}

export async function DELETE(request: NextRequest) {
  return proxyCommunityRequest(request, "/editor/images", {
    requireAuth: true,
  });
}
