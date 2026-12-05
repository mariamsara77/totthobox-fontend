export type CreatorType =
  | "intro-bd"
  | "tourism-bd"
  | "history-bd"
  | "establishment-bd"
  | "people"
  | "apps"
  | "holidays"
  | "community-post";

export interface Creator {
  id: number;
  name: string;
  slug: string;
  avatar_url: string | null;
  profession: string | null;
  is_verified: boolean;
  is_online: boolean;
  last_active_at: string | null;
}
