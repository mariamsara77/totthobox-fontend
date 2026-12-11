export type CommunityPostType = "question" | "article";
export type CommunityPostStatus = "draft" | "pending" | "published" | "rejected";
export type CommunitySort = "latest" | "top" | "unsolved";
export type CommunityMyPostsSort = "latest" | "views" | "votes";
export type CommunityTypeFilter = "all" | CommunityPostType;

export interface CommunityMyPostsStats {
  total_posts: number;
  draft: number;
  pending: number;
  published: number;
  rejected: number;
  total_views: number;
  total_votes: number;
  total_answers: number;
}

export interface CommunityAuthor {
  id: number;
  name: string;
  slug?: string | null;
  avatar_url?: string | null;
  avatar?: string | null;
  profile_photo_url?: string | null;
  profile_photo_path?: string | null;
  image?: string | null;
  photo?: string | null;
  picture?: string | null;
  profile?: {
    photo?: string | null;
    avatar?: string | null;
    avatar_url?: string | null;
  } | null;
}

export interface CommunityCategory {
  id?: number;
  name: string;
  slug: string;
}

export interface CommunityImage {
  id?: number;
  url: string;
  alt?: string | null;
}

export interface CommunityAttachment {
  id?: number;
  url: string;
  name?: string | null;
  filename?: string | null;
  original_name?: string | null;
  size?: number | null;
  mime_type?: string | null;
}

export interface CommunityAnswer {
  id: number;
  post_id: number;
  parent_id?: number | null;
  slug?: string;
  body: string;
  author?: CommunityAuthor | null;
  user?: CommunityAuthor | null;
  views_count?: number;
  votes_count?: number;
  upvotes_count?: number;
  downvotes_count?: number;
  user_vote?: 1 | -1 | 0 | null;
  is_accepted?: boolean;
  replies?: CommunityAnswer[];
  created_at: string;
  updated_at?: string;
}

export interface CommunityPost {
  id: number;
  slug: string;
  type: CommunityPostType;
  title: string;
  body: string;
  excerpt?: string | null;
  status: CommunityPostStatus;
  category?: CommunityCategory | string | null;
  category_slug?: string | null;
  tags?: string[] | Array<{ name: string; slug?: string }>;
  images?: Array<string | CommunityImage>;
  attachments?: Array<string | CommunityAttachment>;
  files?: Array<string | CommunityAttachment>;
  author?: CommunityAuthor | null;
  user?: CommunityAuthor | null;
  views_count?: number;
  votes_count?: number;
  upvotes_count?: number;
  downvotes_count?: number;
  answers_count?: number;
  comments_count?: number;
  user_vote?: 1 | -1 | 0 | null;
  is_solved?: boolean;
  accepted_answer_id?: number | null;
  reading_time?: number | string | null;
  reading_time_minutes?: number | null;
  published_at?: string | null;
  answers?: CommunityAnswer[];
  created_at: string;
  updated_at?: string;
}

export interface CommunityPaginationMeta {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

export interface CommunityPostsResponse {
  success?: boolean;
  data: CommunityPost[];
  meta?: CommunityPaginationMeta;
  current_page?: number;
  last_page?: number;
  per_page?: number;
  total?: number;
  message?: string;
}

export interface CommunityPostDetailResponse {
  success?: boolean;
  data: CommunityPost;
  message?: string;
}

export interface CommunityVoteResponse {
  success?: boolean;
  votes_count?: number;
  user_vote?: 1 | -1 | 0 | null;
  data?: {
    votes_count?: number;
    user_vote?: 1 | -1 | 0 | null;
  };
  message?: string;
}
