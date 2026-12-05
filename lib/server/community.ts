import { laravelJson } from "@/lib/server/laravel";
import { getAuthToken } from "@/lib/auth/session";
import {
  normalizePostDetailResponse,
  normalizePostsResponse,
  type FetchPostsParams,
} from "@/lib/community";
import type {
  CommunityPaginationMeta,
  CommunityPost,
  CommunityPostDetailResponse,
} from "@/types/community";

export async function fetchCommunityPostsServer(
  params: FetchPostsParams = {},
): Promise<{
  posts: CommunityPost[];
  meta: CommunityPaginationMeta;
  error: boolean;
}> {
  const token = await getAuthToken().catch(() => null);
  const searchParams = new URLSearchParams();
  if (params.type && params.type !== "all") searchParams.set("type", params.type);
  if (params.category) searchParams.set("category", params.category);
  if (params.tag) searchParams.set("tag", params.tag);
  if (params.search?.trim()) searchParams.set("search", params.search.trim());
  if (params.sort) searchParams.set("sort", params.sort);
  if (params.per_page) searchParams.set("per_page", String(params.per_page));
  if (params.page && params.page > 1) searchParams.set("page", String(params.page));

  const qs = searchParams.toString();
  const { status, data } = await laravelJson(
    `/community/posts${qs ? `?${qs}` : ""}`,
    { token, timeoutMs: 5000 },
  );

  if (status >= 400 || !data) {
    return {
      posts: [],
      meta: { current_page: 1, last_page: 1, per_page: params.per_page ?? 12, total: 0 },
      error: status >= 500,
    };
  }

  return { ...normalizePostsResponse(data), error: false };
}

export async function fetchCommunityPostBySlugServer(
  slug: string,
): Promise<CommunityPost | null> {
  const token = await getAuthToken().catch(() => null);
  const { status, data } = await laravelJson<CommunityPostDetailResponse>(
    `/community/posts/${encodeURIComponent(slug)}`,
    { token, timeoutMs: 6000 },
  );

  if (status >= 400 || !data) return null;
  return normalizePostDetailResponse(data);
}
