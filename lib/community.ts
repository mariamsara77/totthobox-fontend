import type { Metadata } from "next";
import { countWords, isThinContent } from "@/lib/seo/word-count";
import { countExternalLinks } from "@/lib/anti-spam";
import type {
  CommunityAnswer,
  CommunityAuthor,
  CommunityMyPostsSort,
  CommunityMyPostsStats,
  CommunityPaginationMeta,
  CommunityPost,
  CommunityPostDetailResponse,
  CommunityPostStatus,
  CommunityPostType,
  CommunityPostsResponse,
  CommunitySort,
  CommunityTypeFilter,
  CommunityVoteResponse,
} from "@/types/community";

export const COMMUNITY_CATEGORIES: Array<{ slug: string; name: string }> = [
  { slug: "general", name: "সাধারণ আলোচনা" },
  { slug: "technology", name: "প্রযুক্তি ও টুলস" },
  { slug: "bangladesh", name: "বাংলাদেশ ও নাগরিক সেবা" },
  { slug: "land-tax", name: "জমি, কর ও আইন" },
  { slug: "education", name: "শিক্ষা ও ক্যারিয়ার" },
  { slug: "islam", name: "ইসলাম ও জীবনযাপন" },
  { slug: "tips", name: "টিপস ও গাইড" },
];

export class CommunityApiError extends Error {
  status: number;
  errors?: Record<string, string[]>;

  constructor(
    message: string,
    status: number,
    errors?: Record<string, string[]>,
  ) {
    super(message);
    this.name = "CommunityApiError";
    this.status = status;
    this.errors = errors;
  }
}

const COMMUNITY_API_BASE = (
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "https://admin.totthobox.com"
)
  .replace(/\/+$/, "")
  .replace(/\/api$/i, "");

export function resolveCommunityAvatarUrl(
  author?: CommunityAuthor | null,
): string | null {
  const raw =
    author?.avatar_url ??
    author?.avatar ??
    author?.profile_photo_url ??
    author?.profile_photo_path ??
    author?.image ??
    author?.photo ??
    author?.picture ??
    author?.profile?.avatar_url ??
    author?.profile?.avatar ??
    author?.profile?.photo ??
    null;
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("data:") ||
    trimmed.startsWith("blob:")
  ) {
    return trimmed;
  }
  if (trimmed.startsWith("/")) {
    return `${COMMUNITY_API_BASE}${trimmed}`;
  }
  return `${COMMUNITY_API_BASE}/${trimmed}`;
}

export function getPostAuthor(
  item: { author?: CommunityAuthor | null; user?: CommunityAuthor | null },
): CommunityAuthor {
  const raw = item.author || item.user;
  if (!raw) {
    return {
      id: 0,
      name: "তথ্যবক্স সদস্য",
      avatar_url: null,
      slug: null,
    };
  }
  return {
    ...raw,
    name: raw.name || "তথ্যবক্স সদস্য",
    avatar_url: resolveCommunityAvatarUrl(raw),
  };
}

export function getPostCategoryLabel(post: CommunityPost): string | null {
  if (!post.category && !post.category_slug) return null;
  if (typeof post.category === "string") {
    const found = COMMUNITY_CATEGORIES.find((c) => c.slug === post.category);
    return found ? found.name : post.category;
  }
  if (post.category && typeof post.category === "object") {
    return post.category.name || post.category.slug;
  }
  const found = COMMUNITY_CATEGORIES.find((c) => c.slug === post.category_slug);
  return found ? found.name : post.category_slug || null;
}

export function getPostTags(post: CommunityPost): string[] {
  if (!Array.isArray(post.tags)) return [];
  return post.tags
    .map((t) => (typeof t === "string" ? t : t?.name || t?.slug || ""))
    .filter(Boolean);
}

export interface NormalizedCommunityImage {
  id?: number;
  url: string;
  alt?: string | null;
}

export function getPostImagesWithMeta(
  post: CommunityPost,
): NormalizedCommunityImage[] {
  if (!Array.isArray(post.images)) return [];
  return post.images
    .map((img): NormalizedCommunityImage | null => {
      if (typeof img === "string") {
        const clean = img.trim();
        return clean ? { url: clean } : null;
      }
      if (img && typeof img === "object" && img.url) {
        return { id: img.id, url: img.url, alt: img.alt ?? null };
      }
      return null;
    })
    .filter((item): item is NormalizedCommunityImage => Boolean(item));
}

export function getPostImages(post: CommunityPost): string[] {
  return getPostImagesWithMeta(post).map((img) => img.url);
}

export interface NormalizedCommunityAttachment {
  id?: number;
  url: string;
  name: string;
  size?: number | null;
  mimeType?: string | null;
}

export function getPostAttachments(
  post: CommunityPost,
): NormalizedCommunityAttachment[] {
  const rawList = Array.isArray(post.attachments)
    ? post.attachments
    : Array.isArray(post.files)
      ? post.files
      : [];

  return rawList
    .map((item): NormalizedCommunityAttachment | null => {
      if (typeof item === "string") {
        const cleanUrl = item.trim();
        if (!cleanUrl) return null;
        const nameFromUrl = cleanUrl.split("/").pop()?.split("?")[0] || "সংযুক্ত ফাইল";
        return { url: cleanUrl, name: decodeURIComponent(nameFromUrl) };
      }
      if (item && typeof item === "object" && item.url) {
        const name =
          item.original_name ||
          item.name ||
          item.filename ||
          item.url.split("/").pop()?.split("?")[0] ||
          "সংযুক্ত ফাইল";
        return {
          id: item.id,
          url: item.url,
          name,
          size: item.size ?? null,
          mimeType: item.mime_type ?? null,
        };
      }
      return null;
    })
    .filter((item): item is NormalizedCommunityAttachment => Boolean(item));
}

export function stripPostFormatting(raw: string): string {
  if (!raw) return "";
  return raw
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/[#*_`>\[\]]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function sanitizeCommunityHtml(html: string): string {
  if (!html) return "";
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<(iframe|object|embed|form|input|button|textarea|select)\b[^>]*>[\s\S]*?<\/\1>/gi, "")
    .replace(/<(iframe|object|embed|input)\b[^>]*\/?>/gi, "")
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/\s(href|src)\s*=\s*(['"])\s*javascript:[^'"]*\2/gi, "");
}

export function estimateReadingTime(body: string): number {
  const plain = stripPostFormatting(body);
  const words = plain.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 180));
}

function collectAnswerText(answers: CommunityAnswer[] | undefined): string[] {
  if (!Array.isArray(answers) || answers.length === 0) return [];
  const parts: string[] = [];
  for (const answer of answers) {
    if (typeof answer?.body === "string" && answer.body.trim()) {
      parts.push(answer.body);
    }
    if (Array.isArray(answer?.replies) && answer.replies.length > 0) {
      parts.push(...collectAnswerText(answer.replies));
    }
  }
  return parts;
}

export function isCommunityPostPublished(post: unknown): boolean {
  if (!post || typeof post !== "object") return false;
  const record = post as Record<string, unknown>;
  const slug = typeof record.slug === "string" ? record.slug.trim() : "";
  if (!slug) return false;

  if (record.status !== "published") return false;
  if (record.is_private === true || record.is_hidden === true) return false;
  if (typeof record.visibility === "string" && record.visibility !== "public") {
    return false;
  }

  return true;
}

export function extractCommunityPostText(post: CommunityPost): string {
  const parts: string[] = [];
  if (typeof post.title === "string" && post.title.trim()) {
    parts.push(post.title);
  }
  if (typeof post.body === "string" && post.body.trim()) {
    parts.push(stripPostFormatting(post.body));
  }
  parts.push(...collectAnswerText(post.answers));
  return parts.join(" ");
}

function isCommunityContentApproved(post: CommunityPost): boolean {
  const record = post as unknown as Record<string, unknown>;
  return (
    record.is_approved === true ||
    record.moderation_status === "approved"
  );
}

function hasUnapprovedExternalLinks(post: CommunityPost): boolean {
  if (isCommunityContentApproved(post)) return false;
  const rawParts: string[] = [];
  if (typeof post.body === "string") rawParts.push(post.body);
  if (Array.isArray(post.answers)) {
    for (const ans of post.answers) {
      if (typeof ans?.body === "string") rawParts.push(ans.body);
    }
  }
  return countExternalLinks(rawParts.join(" ")) > 0;
}

export function isCommunityPostIndexable(
  post: CommunityPost,
  minWords = 300,
): boolean {
  if (!isCommunityPostPublished(post)) return false;
  const text = extractCommunityPostText(post);
  if (countWords(text) < 40) return false;
  if (isThinContent(text, minWords)) return false;
  if (hasUnapprovedExternalLinks(post)) return false;
  return true;
}

export function getCommunityPostRobots(
  post: CommunityPost | null,
  minWords = 300,
): NonNullable<Metadata["robots"]> {
  if (!post || !isCommunityPostPublished(post)) {
    return { index: false, follow: false };
  }
  const text = extractCommunityPostText(post);
  if (
    countWords(text) < 40 ||
    isThinContent(text, minWords) ||
    hasUnapprovedExternalLinks(post)
  ) {
    return { index: false, follow: true };
  }
  return { index: true, follow: true };
}

export function normalizePostsResponse(raw: unknown): {
  posts: CommunityPost[];
  meta: CommunityPaginationMeta;
} {
  const obj = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const inner = (obj.data && typeof obj.data === "object" && !Array.isArray(obj.data)
    ? obj.data
    : null) as Record<string, unknown> | null;

  const list = Array.isArray(obj.data)
    ? (obj.data as CommunityPost[])
    : Array.isArray(inner?.data)
      ? (inner.data as CommunityPost[])
      : [];

  const metaSource = (obj.meta || inner || obj) as Record<string, unknown>;
  const meta: CommunityPaginationMeta = {
    current_page: Number(metaSource.current_page || 1),
    last_page: Number(metaSource.last_page || 1),
    per_page: Number(metaSource.per_page || 12),
    total: Number(metaSource.total ?? list.length),
  };

  return { posts: list, meta };
}

async function parseApiResponse<T>(res: Response): Promise<T> {
  const isJson = res.headers.get("content-type")?.includes("application/json");
  const data = isJson ? await res.json().catch(() => null) : null;

  if (!res.ok) {
    const message =
      (data && typeof data.message === "string" && data.message) ||
      "অনুরোধটি সম্পন্ন করা যায়নি।";
    const errors =
      data && typeof data.errors === "object" ? data.errors : undefined;
    throw new CommunityApiError(message, res.status, errors);
  }

  return data as T;
}

export interface FetchPostsParams {
  type?: CommunityTypeFilter;
  category?: string;
  tag?: string;
  search?: string;
  sort?: CommunitySort;
  per_page?: number;
  page?: number;
}

export async function fetchCommunityPosts(
  params: FetchPostsParams = {},
): Promise<{ posts: CommunityPost[]; meta: CommunityPaginationMeta }> {
  const searchParams = new URLSearchParams();
  if (params.type && params.type !== "all") searchParams.set("type", params.type);
  if (params.category) searchParams.set("category", params.category);
  if (params.tag) searchParams.set("tag", params.tag);
  if (params.search?.trim()) searchParams.set("search", params.search.trim());
  if (params.sort) searchParams.set("sort", params.sort);
  if (params.per_page) searchParams.set("per_page", String(params.per_page));
  if (params.page && params.page > 1) searchParams.set("page", String(params.page));

  const qs = searchParams.toString();
  const res = await fetch(`/api/community/posts${qs ? `?${qs}` : ""}`, {
    cache: "no-store",
  });
  const json = await parseApiResponse<CommunityPostsResponse>(res);
  return normalizePostsResponse(json);
}

export function normalizePostDetailResponse(
  raw: unknown,
): CommunityPost | null {
  if (!raw || typeof raw !== "object") return null;
  const obj = raw as Record<string, unknown>;
  const level1 =
    obj.data && typeof obj.data === "object" && !Array.isArray(obj.data)
      ? (obj.data as Record<string, unknown>)
      : obj;

  const nestedPost =
    level1.post && typeof level1.post === "object" && !Array.isArray(level1.post)
      ? (level1.post as Record<string, unknown>)
      : null;

  const base = nestedPost ?? level1;
  if (!base || base.id === undefined || base.id === null) {
    return null;
  }

  const answers = Array.isArray(base.answers)
    ? base.answers
    : Array.isArray(level1.answers)
      ? level1.answers
      : undefined;

  const resolvedBody =
    typeof base.body === "string" && base.body.length > 0
      ? base.body
      : typeof base.content === "string"
        ? base.content
        : "";

  return {
    ...(base as unknown as CommunityPost),
    body: resolvedBody,
    ...(answers ? { answers: answers as CommunityAnswer[] } : {}),
  };
}

export async function fetchCommunityPostBySlug(
  slug: string,
): Promise<CommunityPost> {
  const res = await fetch(`/api/community/posts/${encodeURIComponent(slug)}`, {
    cache: "no-store",
  });
  const json = await parseApiResponse<CommunityPostDetailResponse>(res);
  const post = normalizePostDetailResponse(json);
  if (!post) {
    throw new CommunityApiError("পোস্টের তথ্য সঠিকভাবে পাওয়া যায়নি।", 404);
  }
  return post;
}

export interface FetchMyPostsParams {
  status?: CommunityPostStatus | "all" | "";
  type?: CommunityTypeFilter;
  search?: string;
  sort?: CommunityMyPostsSort;
  per_page?: number;
  page?: number;
}

export async function fetchMyCommunityStats(): Promise<CommunityMyPostsStats> {
  const res = await fetch("/api/community/my/posts/stats", {
    cache: "no-store",
  });
  const json = await parseApiResponse<
    CommunityMyPostsStats | { data?: CommunityMyPostsStats }
  >(res);
  const raw =
    json && typeof json === "object" && "data" in json && json.data
      ? json.data
      : (json as CommunityMyPostsStats);
  return {
    total_posts: Number(raw?.total_posts ?? 0),
    draft: Number(raw?.draft ?? 0),
    pending: Number(raw?.pending ?? 0),
    published: Number(raw?.published ?? 0),
    rejected: Number(raw?.rejected ?? 0),
    total_views: Number(raw?.total_views ?? 0),
    total_votes: Number(raw?.total_votes ?? 0),
    total_answers: Number(raw?.total_answers ?? 0),
  };
}

export async function fetchMyCommunityPosts(
  params: FetchMyPostsParams = {},
): Promise<{ posts: CommunityPost[]; meta: CommunityPaginationMeta }> {
  const searchParams = new URLSearchParams();
  if (params.status && params.status !== "all") {
    searchParams.set("status", params.status);
  }
  if (params.type && params.type !== "all") {
    searchParams.set("type", params.type);
  }
  if (params.search?.trim()) {
    searchParams.set("search", params.search.trim());
  }
  if (params.sort) {
    searchParams.set("sort", params.sort);
  }
  if (params.per_page) {
    searchParams.set("per_page", String(params.per_page));
  }
  if (params.page && params.page > 1) {
    searchParams.set("page", String(params.page));
  }

  const qs = searchParams.toString();
  const res = await fetch(`/api/community/my/posts${qs ? `?${qs}` : ""}`, {
    cache: "no-store",
  });
  const json = await parseApiResponse<CommunityPostsResponse>(res);
  return normalizePostsResponse(json);
}

export async function fetchMyCommunityPostById(
  id: number | string,
): Promise<CommunityPost> {
  const res = await fetch(
    `/api/community/my/posts/${encodeURIComponent(String(id))}`,
    { cache: "no-store" },
  );
  const json = await parseApiResponse<CommunityPostDetailResponse>(res);
  const post = normalizePostDetailResponse(json);
  if (!post) {
    throw new CommunityApiError("পোস্টের তথ্য সঠিকভাবে পাওয়া যায়নি।", 404);
  }
  return post;
}

export interface SavePostPayload {
  type: CommunityPostType;
  title: string;
  body: string;
  excerpt?: string;
  category_slug?: string;
  tags?: string[];
  status: CommunityPostStatus;
  images?: File[];
  attachments?: File[];
  remove_image_ids?: number[];
  remove_attachment_ids?: number[];
}

export async function createCommunityPost(
  payload: SavePostPayload,
): Promise<CommunityPost> {
  const hasFiles = Boolean(
    (payload.images && payload.images.length > 0) ||
      (payload.attachments && payload.attachments.length > 0),
  );
  let body: BodyInit;

  if (hasFiles) {
    const formData = new FormData();
    formData.append("type", payload.type);
    formData.append("title", payload.title);
    formData.append("body", payload.body);
    formData.append("status", payload.status);
    if (payload.excerpt) formData.append("excerpt", payload.excerpt);
    if (payload.category_slug) formData.append("category_slug", payload.category_slug);
    for (const tag of payload.tags || []) {
      formData.append("tags[]", tag);
    }
    for (const file of payload.images || []) {
      formData.append("images[]", file);
    }
    for (const file of payload.attachments || []) {
      formData.append("attachments[]", file);
    }
    body = formData;
  } else {
    body = JSON.stringify({
      type: payload.type,
      title: payload.title,
      body: payload.body,
      excerpt: payload.excerpt || undefined,
      category_slug: payload.category_slug || undefined,
      tags: payload.tags || [],
      status: payload.status,
    });
  }

  const res = await fetch("/api/community/posts", {
    method: "POST",
    headers: hasFiles ? undefined : { "Content-Type": "application/json" },
    body,
  });
  const json = await parseApiResponse<CommunityPostDetailResponse>(res);
  return (json.data ?? json) as CommunityPost;
}

export async function updateCommunityPost(
  postIdOrSlug: number | string,
  payload: Partial<SavePostPayload>,
): Promise<CommunityPost> {
  const hasFiles = Boolean(
    (payload.images && payload.images.length > 0) ||
      (payload.attachments && payload.attachments.length > 0),
  );
  let body: BodyInit;

  if (hasFiles) {
    const formData = new FormData();
    formData.append("_method", "PATCH");
    if (payload.type) formData.append("type", payload.type);
    if (payload.title) formData.append("title", payload.title);
    if (payload.body) formData.append("body", payload.body);
    if (payload.status) formData.append("status", payload.status);
    if (payload.excerpt !== undefined) formData.append("excerpt", payload.excerpt);
    if (payload.category_slug) formData.append("category_slug", payload.category_slug);
    for (const tag of payload.tags || []) {
      formData.append("tags[]", tag);
    }
    for (const file of payload.images || []) {
      formData.append("images[]", file);
    }
    for (const file of payload.attachments || []) {
      formData.append("attachments[]", file);
    }
    for (const id of payload.remove_image_ids || []) {
      formData.append("remove_image_ids[]", String(id));
    }
    for (const id of payload.remove_attachment_ids || []) {
      formData.append("remove_attachment_ids[]", String(id));
    }
    body = formData;
  } else {
    body = JSON.stringify({
      type: payload.type,
      title: payload.title,
      body: payload.body,
      excerpt: payload.excerpt,
      category_slug: payload.category_slug,
      tags: payload.tags,
      status: payload.status,
      remove_image_ids: payload.remove_image_ids,
      remove_attachment_ids: payload.remove_attachment_ids,
    });
  }

  const res = await fetch(
    `/api/community/posts/${encodeURIComponent(String(postIdOrSlug))}`,
    {
      method: hasFiles ? "POST" : "PATCH",
      headers: hasFiles ? undefined : { "Content-Type": "application/json" },
      body,
    },
  );
  const json = await parseApiResponse<CommunityPostDetailResponse>(res);
  return (json.data ?? json) as CommunityPost;
}

export async function deleteCommunityPost(
  postIdOrSlug: number | string,
): Promise<void> {
  const res = await fetch(
    `/api/community/posts/${encodeURIComponent(String(postIdOrSlug))}`,
    { method: "DELETE" },
  );
  await parseApiResponse(res);
}

export async function createCommunityAnswer(
  postId: number | string,
  payload: { body: string; parent_id?: number | null },
): Promise<CommunityAnswer> {
  const res = await fetch(
    `/api/community/posts/${encodeURIComponent(String(postId))}/answers`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    },
  );
  const json = await parseApiResponse<{ data?: CommunityAnswer } & CommunityAnswer>(res);
  return (json.data ?? json) as CommunityAnswer;
}

export async function updateCommunityAnswer(
  answerId: number,
  body: string,
): Promise<CommunityAnswer> {
  const res = await fetch(`/api/community/answers/${answerId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ body }),
  });
  const json = await parseApiResponse<{ data?: CommunityAnswer } & CommunityAnswer>(res);
  return (json.data ?? json) as CommunityAnswer;
}

export async function deleteCommunityAnswer(answerId: number): Promise<void> {
  const res = await fetch(`/api/community/answers/${answerId}`, {
    method: "DELETE",
  });
  await parseApiResponse(res);
}

export async function acceptCommunityAnswer(
  postId: number,
  answerId: number,
): Promise<void> {
  const res = await fetch(
    `/api/community/posts/${postId}/accept-answer/${answerId}`,
    { method: "POST" },
  );
  await parseApiResponse(res);
}

export async function toggleCommunityVote(payload: {
  target_type: "post" | "answer";
  target_id: number | string;
  value: 1 | -1;
}): Promise<CommunityVoteResponse> {
  if (
    payload.target_id === undefined ||
    payload.target_id === null ||
    String(payload.target_id).trim() === ""
  ) {
    throw new CommunityApiError("ভোটের লক্ষ্য (target_id) পাওয়া যায়নি।", 422);
  }

  const numericId = Number(payload.target_id);
  const res = await fetch("/api/community/vote", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      target_type: payload.target_type,
      target_id: Number.isFinite(numericId) && numericId > 0 ? numericId : payload.target_id,
      value: payload.value,
    }),
  });
  return parseApiResponse<CommunityVoteResponse>(res);
}
