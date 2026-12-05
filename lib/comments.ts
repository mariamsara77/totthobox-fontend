import { COMMENT_DEFAULT_PER_PAGE } from "@/config/commentables";
import type {
  Comment,
  CommentDeleteResponse,
  CommentListMeta,
  CommentListParams,
  CommentListResponse,
  CommentMutationResponse,
  CommentReactionResponse,
  CommentReactionValue,
  CommentReactions,
  CreateCommentPayload,
  UpdateCommentPayload,
} from "@/types/comments";

export class CommentApiError extends Error {
  status: number;
  errors?: Record<string, string[]>;

  constructor(
    message: string,
    status: number,
    errors?: Record<string, string[]>,
  ) {
    super(message);
    this.name = "CommentApiError";
    this.status = status;
    this.errors = errors;
  }
}

interface ErrorPayload {
  message?: unknown;
  errors?: unknown;
}

function getDefaultErrorMessage(status: number): string {
  switch (status) {
    case 401:
      return "এই কাজটি করতে অনুগ্রহ করে লগইন করুন।";
    case 403:
      return "এই কাজটি করার অনুমতি আপনার নেই।";
    case 404:
      return "মন্তব্যটি পাওয়া যায়নি।";
    case 422:
      return "প্রদত্ত তথ্য সঠিক নয়। অনুগ্রহ করে আবার যাচাই করুন।";
    case 429:
      return "একটু পরে আবার চেষ্টা করুন।";
    default:
      return "মন্তব্য লোড বা সংরক্ষণ করা যায়নি।";
  }
}

function normalizeValidationErrors(
  rawErrors: unknown,
): Record<string, string[]> | undefined {
  if (!rawErrors || typeof rawErrors !== "object" || Array.isArray(rawErrors)) {
    return undefined;
  }

  const normalized: Record<string, string[]> = {};
  for (const [key, value] of Object.entries(rawErrors)) {
    if (Array.isArray(value)) {
      const messages = value.filter(
        (item): item is string => typeof item === "string" && item.trim().length > 0,
      );
      if (messages.length > 0) {
        normalized[key] = messages;
      }
    } else if (typeof value === "string" && value.trim().length > 0) {
      normalized[key] = [value];
    }
  }

  return Object.keys(normalized).length > 0 ? normalized : undefined;
}

async function parseCommentResponse<T>(res: Response): Promise<T> {
  const isJson = res.headers.get("content-type")?.includes("application/json");
  const data = (isJson ? await res.json().catch(() => null) : null) as
    | (ErrorPayload & T)
    | null;

  if (!res.ok) {
    const errors = normalizeValidationErrors(data?.errors);
    const message =
      res.status === 429
        ? "একটু পরে আবার চেষ্টা করুন।"
        : (data && typeof data.message === "string" && data.message.trim()
            ? data.message
            : getDefaultErrorMessage(res.status));

    throw new CommentApiError(message, res.status, errors);
  }

  return (data ?? ({} as T)) as T;
}

function normalizeComment(raw: Comment): Comment {
  return {
    ...raw,
    is_edited: Boolean(raw.is_edited),
    edited_at: raw.edited_at ?? null,
    parent_id: raw.parent_id ?? null,
    root_id: raw.root_id ?? null,
    depth: typeof raw.depth === "number" ? raw.depth : 0,
    user: {
      id: raw.user?.id ?? 0,
      name: raw.user?.name || "তথ্যবক্স সদস্য",
      avatar: raw.user?.avatar ?? raw.user?.avatar_url ?? null,
      avatar_url: raw.user?.avatar_url ?? raw.user?.avatar ?? null,
    },
    reactions: {
      likes: Number(raw.reactions?.likes ?? 0),
      dislikes: Number(raw.reactions?.dislikes ?? 0),
      my_reaction: raw.reactions?.my_reaction ?? null,
    },
    permissions: {
      can_reply: Boolean(raw.permissions?.can_reply),
      can_edit: Boolean(raw.permissions?.can_edit),
      can_delete: Boolean(raw.permissions?.can_delete),
    },
    replies: Array.isArray(raw.replies) ? raw.replies.map(normalizeComment) : [],
  };
}

function normalizeListResponse(raw: CommentListResponse): CommentListResponse {
  const list = Array.isArray(raw.data) ? raw.data.map(normalizeComment) : [];
  const rawMeta = raw.meta ?? ({} as Partial<CommentListMeta>);
  const total = Number(rawMeta.total ?? list.length);

  return {
    data: list,
    meta: {
      current_page: Number(rawMeta.current_page ?? 1),
      last_page: Number(rawMeta.last_page ?? 1),
      per_page: Number(rawMeta.per_page ?? COMMENT_DEFAULT_PER_PAGE),
      total,
      total_comments: Number(rawMeta.total_comments ?? total),
    },
  };
}

export const commentsApi = {
  async list(params: CommentListParams): Promise<CommentListResponse> {
    const searchParams = new URLSearchParams({
      type: params.type,
      id: String(params.id),
      sort: params.sort ?? "latest",
      per_page: String(params.per_page ?? COMMENT_DEFAULT_PER_PAGE),
      page: String(params.page ?? 1),
    });

    const res = await fetch(`/api/comments?${searchParams.toString()}`, {
      cache: "no-store",
    });
    const json = await parseCommentResponse<CommentListResponse>(res);
    return normalizeListResponse(json);
  },

  async get(commentId: number | string): Promise<Comment> {
    const res = await fetch(
      `/api/comments/${encodeURIComponent(String(commentId))}`,
      { cache: "no-store" },
    );
    const json = await parseCommentResponse<{ data: Comment }>(res);
    return normalizeComment(json.data);
  },

  async create(payload: CreateCommentPayload): Promise<CommentMutationResponse> {
    const body: Record<string, unknown> = {
      type: payload.type,
      id: payload.id,
      content: payload.content,
    };
    if (payload.parent_id !== undefined && payload.parent_id !== null) {
      body.parent_id = payload.parent_id;
    }

    const res = await fetch("/api/comments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const json = await parseCommentResponse<CommentMutationResponse>(res);
    return {
      ...json,
      data: normalizeComment(json.data),
    };
  },

  async update(
    commentId: number | string,
    payload: UpdateCommentPayload,
  ): Promise<CommentMutationResponse> {
    const res = await fetch(
      `/api/comments/${encodeURIComponent(String(commentId))}`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      },
    );
    const json = await parseCommentResponse<CommentMutationResponse>(res);
    return {
      ...json,
      data: normalizeComment(json.data),
    };
  },

  async remove(commentId: number | string): Promise<CommentDeleteResponse> {
    const res = await fetch(
      `/api/comments/${encodeURIComponent(String(commentId))}`,
      {
        method: "DELETE",
      },
    );
    return parseCommentResponse<CommentDeleteResponse>(res);
  },

  async react(
    commentId: number | string,
    reaction: CommentReactionValue,
  ): Promise<CommentReactions> {
    const res = await fetch(
      `/api/comments/${encodeURIComponent(String(commentId))}/reaction`,
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reaction }),
      },
    );
    const json = await parseCommentResponse<CommentReactionResponse>(res);
    return {
      likes: Number(json.data?.likes ?? 0),
      dislikes: Number(json.data?.dislikes ?? 0),
      my_reaction: json.data?.my_reaction ?? null,
    };
  },
};
