"use client";

import { useCallback, useMemo } from "react";
import useSWRInfinite from "swr/infinite";
import toast from "react-hot-toast";
import { COMMENT_DEFAULT_PER_PAGE } from "@/config/commentables";
import { useAuth } from "@/context/AuthContext";
import { useAuthModal } from "@/context/AuthModalContext";
import { CommentApiError, commentsApi } from "@/lib/comments";
import type {
  Comment,
  CommentListResponse,
  CommentReactionValue,
  CommentReactions,
  CommentSortOption,
  CommentableType,
} from "@/types/comments";

type CommentsKey = [
  "comments",
  CommentableType,
  string,
  CommentSortOption,
  number,
  number,
  "auth" | "guest",
];

function countSubtree(comment: Comment): number {
  if (!comment.replies || comment.replies.length === 0) {
    return 1;
  }
  return (
    1 + comment.replies.reduce((sum, reply) => sum + countSubtree(reply), 0)
  );
}

function insertReplyIntoList(
  list: Comment[],
  parentId: number | string,
  newComment: Comment,
): { list: Comment[]; inserted: boolean } {
  let inserted = false;
  const next = list.map((item) => {
    if (String(item.id) === String(parentId)) {
      inserted = true;
      const exists = item.replies.some(
        (r) => String(r.id) === String(newComment.id),
      );
      return {
        ...item,
        replies: exists ? item.replies : [...item.replies, newComment],
      };
    }

    if (item.replies.length > 0) {
      const childResult = insertReplyIntoList(
        item.replies,
        parentId,
        newComment,
      );
      if (childResult.inserted) {
        inserted = true;
        return { ...item, replies: childResult.list };
      }
    }

    return item;
  });

  return { list: next, inserted };
}

function updateCommentInList(
  list: Comment[],
  updated: Comment,
): { list: Comment[]; found: boolean } {
  let found = false;
  const next = list.map((item) => {
    if (String(item.id) === String(updated.id)) {
      found = true;
      return {
        ...updated,
        replies:
          updated.replies.length > 0 ? updated.replies : item.replies,
      };
    }

    if (item.replies.length > 0) {
      const childResult = updateCommentInList(item.replies, updated);
      if (childResult.found) {
        found = true;
        return { ...item, replies: childResult.list };
      }
    }

    return item;
  });

  return { list: next, found };
}

function removeCommentFromList(
  list: Comment[],
  targetId: number | string,
): { list: Comment[]; removedCount: number } {
  let removedCount = 0;
  const next: Comment[] = [];

  for (const item of list) {
    if (String(item.id) === String(targetId)) {
      removedCount += countSubtree(item);
      continue;
    }

    if (item.replies.length > 0) {
      const childResult = removeCommentFromList(item.replies, targetId);
      if (childResult.removedCount > 0) {
        removedCount += childResult.removedCount;
        next.push({ ...item, replies: childResult.list });
        continue;
      }
    }

    next.push(item);
  }

  return { list: next, removedCount };
}

function updateReactionInList(
  list: Comment[],
  commentId: number | string,
  reactions: CommentReactions,
): { list: Comment[]; found: boolean } {
  let found = false;
  const next = list.map((item) => {
    if (String(item.id) === String(commentId)) {
      found = true;
      return { ...item, reactions };
    }

    if (item.replies.length > 0) {
      const childResult = updateReactionInList(
        item.replies,
        commentId,
        reactions,
      );
      if (childResult.found) {
        found = true;
        return { ...item, replies: childResult.list };
      }
    }

    return item;
  });

  return { list: next, found };
}

function computeOptimisticReactions(
  current: CommentReactions,
  nextReaction: CommentReactionValue,
): CommentReactions {
  let likes = current.likes;
  let dislikes = current.dislikes;

  if (current.my_reaction === "like") {
    likes = Math.max(0, likes - 1);
  } else if (current.my_reaction === "dislike") {
    dislikes = Math.max(0, dislikes - 1);
  }

  if (nextReaction === "like") {
    likes += 1;
  } else if (nextReaction === "dislike") {
    dislikes += 1;
  }

  return {
    likes,
    dislikes,
    my_reaction: nextReaction,
  };
}

interface UseCommentsOptions {
  type: CommentableType;
  id: number | string;
  sort?: CommentSortOption;
  perPage?: number;
  enabled?: boolean;
}

export function useComments({
  type,
  id,
  sort = "latest",
  perPage = COMMENT_DEFAULT_PER_PAGE,
  enabled = true,
}: UseCommentsOptions) {
  const { isLoggedIn } = useAuth();
  const { openLoginModal } = useAuthModal();

  const normalizedId = String(id ?? "").trim();
  const hasValidId =
    enabled &&
    normalizedId.length > 0 &&
    normalizedId !== "undefined" &&
    normalizedId !== "null";

  const authScope: "auth" | "guest" = isLoggedIn ? "auth" : "guest";

  const getKey = useCallback(
    (
      pageIndex: number,
      previousPageData: CommentListResponse | null,
    ): CommentsKey | null => {
      if (!hasValidId) return null;
      if (
        previousPageData &&
        previousPageData.meta.current_page >= previousPageData.meta.last_page
      ) {
        return null;
      }
      return [
        "comments",
        type,
        normalizedId,
        sort,
        perPage,
        pageIndex + 1,
        authScope,
      ];
    },
    [hasValidId, type, normalizedId, sort, perPage, authScope],
  );

  const {
    data,
    error,
    size,
    setSize,
    isLoading,
    isValidating,
    mutate,
  } = useSWRInfinite<CommentListResponse, CommentApiError>(
    getKey,
    ([, reqType, reqId, reqSort, reqPerPage, reqPage]: CommentsKey) =>
      commentsApi.list({
        type: reqType,
        id: reqId,
        sort: reqSort,
        per_page: reqPerPage,
        page: reqPage,
      }),
    {
      revalidateFirstPage: false,
      revalidateOnFocus: false,
      shouldRetryOnError: false,
    },
  );

  const comments = useMemo(() => {
    if (!data) return [];
    const seen = new Set<string>();
    const merged: Comment[] = [];
    for (const page of data) {
      for (const item of page.data) {
        const key = String(item.id);
        if (!seen.has(key)) {
          seen.add(key);
          merged.push(item);
        }
      }
    }
    return merged;
  }, [data]);

  const lastPage = data?.[data.length - 1];
  const firstPage = data?.[0];
  const totalComments =
    firstPage?.meta.total_comments ?? lastPage?.meta.total_comments ?? 0;
  const hasMore = Boolean(
    lastPage && lastPage.meta.current_page < lastPage.meta.last_page,
  );
  const isLoadingMore =
    isValidating && Boolean(data && size > 1 && data.length < size);

  const handleMutationError = useCallback(
    (err: unknown, fallbackMessage: string) => {
      if (err instanceof CommentApiError) {
        if (err.status === 401) {
          openLoginModal({ reason: "মন্তব্য করতে অনুগ্রহ করে লগইন করুন।" });
          return;
        }
        if (err.status === 429) {
          toast.error("একটু পরে আবার চেষ্টা করুন।");
          return;
        }
        if (err.status !== 422) {
          toast.error(err.message || fallbackMessage);
        }
        return;
      }
      toast.error(err instanceof Error ? err.message : fallbackMessage);
    },
    [openLoginModal],
  );

  const loadMore = useCallback(() => {
    if (!hasMore || isLoadingMore) return;
    void setSize((prev) => prev + 1);
  }, [hasMore, isLoadingMore, setSize]);

  const retry = useCallback(() => {
    void mutate();
  }, [mutate]);

  const createComment = useCallback(
    async (payload: {
      content: string;
      parent_id?: number | string | null;
    }): Promise<Comment> => {
      if (!isLoggedIn) {
        openLoginModal({ reason: "মন্তব্য করতে অনুগ্রহ করে লগইন করুন।" });
        throw new CommentApiError("লগইন প্রয়োজন।", 401);
      }

      try {
        const res = await commentsApi.create({
          type,
          id: normalizedId,
          content: payload.content,
          parent_id: payload.parent_id ?? null,
        });
        const created = res.data;

        await mutate(
          (pages) => {
            if (!pages || pages.length === 0) {
              return [
                {
                  data: [created],
                  meta: {
                    current_page: 1,
                    last_page: 1,
                    per_page: perPage,
                    total: 1,
                    total_comments: 1,
                  },
                },
              ];
            }

            if (payload.parent_id !== undefined && payload.parent_id !== null) {
              let inserted = false;
              const nextPages = pages.map((page) => {
                if (inserted) {
                  return {
                    ...page,
                    meta: {
                      ...page.meta,
                      total_comments: page.meta.total_comments + 1,
                    },
                  };
                }
                const result = insertReplyIntoList(
                  page.data,
                  payload.parent_id!,
                  created,
                );
                if (result.inserted) {
                  inserted = true;
                }
                return {
                  ...page,
                  data: result.list,
                  meta: {
                    ...page.meta,
                    total_comments: page.meta.total_comments + 1,
                  },
                };
              });
              return nextPages;
            }

            return pages.map((page, index) => {
              const nextTotal = page.meta.total + 1;
              const nextTotalComments = page.meta.total_comments + 1;
              const isTargetPage =
                sort === "oldest"
                  ? index === pages.length - 1
                  : index === 0;

              if (!isTargetPage) {
                return {
                  ...page,
                  meta: {
                    ...page.meta,
                    total: nextTotal,
                    total_comments: nextTotalComments,
                  },
                };
              }

              const nextData =
                sort === "oldest"
                  ? [...page.data, created]
                  : [created, ...page.data];

              return {
                ...page,
                data: nextData,
                meta: {
                  ...page.meta,
                  total: nextTotal,
                  total_comments: nextTotalComments,
                },
              };
            });
          },
          { revalidate: false },
        );

        return created;
      } catch (err) {
        handleMutationError(err, "মন্তব্য পাঠানো যায়নি।");
        throw err;
      }
    },
    [
      handleMutationError,
      isLoggedIn,
      mutate,
      normalizedId,
      openLoginModal,
      perPage,
      sort,
      type,
    ],
  );

  const updateComment = useCallback(
    async (commentId: number | string, content: string): Promise<Comment> => {
      if (!isLoggedIn) {
        openLoginModal({ reason: "মন্তব্য সম্পাদনা করতে লগইন করুন।" });
        throw new CommentApiError("লগইন প্রয়োজন।", 401);
      }

      try {
        const res = await commentsApi.update(commentId, { content });
        const updated = res.data;

        await mutate(
          (pages) =>
            pages?.map((page) => {
              const result = updateCommentInList(page.data, updated);
              return result.found ? { ...page, data: result.list } : page;
            }),
          { revalidate: false },
        );

        return updated;
      } catch (err) {
        handleMutationError(err, "মন্তব্য সম্পাদনা করা যায়নি।");
        throw err;
      }
    },
    [handleMutationError, isLoggedIn, mutate, openLoginModal],
  );

  const deleteComment = useCallback(
    async (commentId: number | string): Promise<void> => {
      if (!isLoggedIn) {
        openLoginModal({ reason: "মন্তব্য মুছতে লগইন করুন।" });
        throw new CommentApiError("লগইন প্রয়োজন।", 401);
      }

      try {
        await commentsApi.remove(commentId);

        await mutate((pages) => {
          if (!pages) return pages;

          let totalRemoved = 0;
          let topLevelRemoved = false;
          const mapped = pages.map((page) => {
            const wasTopLevel = page.data.some(
              (c) => String(c.id) === String(commentId),
            );
            if (wasTopLevel) {
              topLevelRemoved = true;
            }
            const result = removeCommentFromList(page.data, commentId);
            totalRemoved += result.removedCount;
            return { ...page, data: result.list };
          });

          if (totalRemoved === 0) return pages;

          return mapped.map((page) => ({
            ...page,
            meta: {
              ...page.meta,
              total: topLevelRemoved
                ? Math.max(0, page.meta.total - 1)
                : page.meta.total,
              total_comments: Math.max(
                0,
                page.meta.total_comments - totalRemoved,
              ),
            },
          }));
        }, { revalidate: false });
      } catch (err) {
        handleMutationError(err, "মন্তব্য মুছে ফেলা যায়নি।");
        throw err;
      }
    },
    [handleMutationError, isLoggedIn, mutate, openLoginModal],
  );

  const reactToComment = useCallback(
    async (
      commentId: number | string,
      currentReactions: CommentReactions,
      clickedReaction: "like" | "dislike",
    ): Promise<void> => {
      if (!isLoggedIn) {
        openLoginModal({ reason: "মন্তব্যে রিঅ্যাকশন দিতে লগইন করুন।" });
        return;
      }

      const nextReaction: CommentReactionValue =
        currentReactions.my_reaction === clickedReaction
          ? null
          : clickedReaction;

      const optimistic = computeOptimisticReactions(
        currentReactions,
        nextReaction,
      );
      const previousPages = data;

      await mutate(
        (pages) =>
          pages?.map((page) => {
            const result = updateReactionInList(
              page.data,
              commentId,
              optimistic,
            );
            return result.found ? { ...page, data: result.list } : page;
          }),
        { revalidate: false },
      );

      try {
        const serverReactions = await commentsApi.react(commentId, nextReaction);
        await mutate(
          (pages) =>
            pages?.map((page) => {
              const result = updateReactionInList(
                page.data,
                commentId,
                serverReactions,
              );
              return result.found ? { ...page, data: result.list } : page;
            }),
          { revalidate: false },
        );
      } catch (err) {
        await mutate(previousPages, { revalidate: false });
        handleMutationError(err, "রিঅ্যাকশন সংরক্ষণ করা যায়নি।");
      }
    },
    [data, handleMutationError, isLoggedIn, mutate, openLoginModal],
  );

  return {
    comments,
    totalComments,
    isLoading: hasValidId ? isLoading : false,
    isLoadingMore,
    hasMore,
    error: error ?? null,
    loadMore,
    retry,
    createComment,
    updateComment,
    deleteComment,
    reactToComment,
  };
}
