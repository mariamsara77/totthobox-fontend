export const dynamic = "force-dynamic";
export const revalidate = 0;

import { NextRequest } from "next/server";
import { proxyCommunityRequest } from "@/lib/server/community-proxy";

export async function POST(request: NextRequest) {
  return proxyCommunityRequest(request, "/community/vote", {
    requireAuth: true,
  });
}
