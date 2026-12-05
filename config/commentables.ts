export const COMMENTABLE_TYPES = {
  COMMUNITY_POST: "community-post",
  COMMUNITY_ANSWER: "community-answer",
  PERSON: "person",
  ESTABLISHMENT_BD: "establishment_bd",
  TOURISM_BD: "tourism_bd",
  HISTORY_BD: "history_bd",
  INTRO_BD: "intro_bd",
  HOLIDAY: "holiday",
  BASIC_ISLAM: "basic_islam",
  DOWA: "dowa",
  SIGN: "sign",
} as const;

export type CommentableType =
  (typeof COMMENTABLE_TYPES)[keyof typeof COMMENTABLE_TYPES];

export const COMMENT_MAX_DEPTH = 3;
export const COMMENT_MIN_LENGTH = 2;
export const COMMENT_MAX_LENGTH = 1000;
export const COMMENT_DEFAULT_PER_PAGE = 10;
