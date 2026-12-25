export const dynamic = "force-dynamic";
export const revalidate = 0;

import { NextRequest } from "next/server";
import { proxyCommunityRequest } from "@/lib/server/community-proxy";

export async function PATCH(request: NextRequest) {
  return proxyCommunityRequest(request, "/editor/images/metadata", {
    requireAuth: true,
  });
}
