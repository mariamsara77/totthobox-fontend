import type { CommentableType } from "@/config/commentables";

export type { CommentableType };

export type CommentSortOption = "latest" | "oldest" | "popular";

export type CommentReactionValue = "like" | "dislike" | null;

export interface CommentUser {
  id: number | string;
  name: string;
  avatar?: string | null;
  avatar_url?: string | null;
}

export interface CommentReactions {
  likes: number;
  dislikes: number;
  my_reaction: CommentReactionValue;
}

export interface CommentPermissions {
  can_reply: boolean;
  can_edit: boolean;
  can_delete: boolean;
}

export interface Comment {
  id: number | string;
  content: string;
  parent_id: number | string | null;
  root_id: number | string | null;
  depth: number;
  is_edited: boolean;
  edited_at: string | null;
  created_at: string;
  user: CommentUser;
  reactions: CommentReactions;
  permissions: CommentPermissions;
  replies: Comment[];
}

export interface CommentListMeta {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
  total_comments: number;
}

export interface CommentListResponse {
  data: Comment[];
  meta: CommentListMeta;
}

export interface CommentMutationResponse {
  data: Comment;
  message?: string;
}

export interface CommentDeleteResponse {
  message?: string;
  deleted_id: number | string;
}

export interface CommentReactionResponse {
  data: CommentReactions;
}

export interface CommentListParams {
  type: CommentableType;
  id: number | string;
  sort?: CommentSortOption;
  per_page?: number;
  page?: number;
}

export interface CreateCommentPayload {
  type: CommentableType;
  id: number | string;
  content: string;
  parent_id?: number | string | null;
}

export interface UpdateCommentPayload {
  content: string;
}
