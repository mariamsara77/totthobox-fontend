"use client";

import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { ChevronDown, ChevronUp, MessageSquare } from "lucide-react";
import { CommentForm } from "@/components/comments/CommentForm";
import { CommentItem } from "@/components/comments/CommentItem";
import { useComments } from "@/hooks/useComments";
import type { CommentSortOption, CommentableType } from "@/types/comments";

interface CommentSectionBodyProps {
  type: CommentableType;
  id: number | string;
  title?: string;
  defaultOpen?: boolean;
  eager?: boolean;
  onCountChange?: (
    count: number | null,
    meta: { isLoading: boolean; error: boolean },
  ) => void;
}

const SORT_OPTIONS: { value: CommentSortOption; label: string }[] = [
  { value: "latest", label: "সর্বশেষ" },
  { value: "oldest", label: "পুরাতন" },
  { value: "popular", label: "জনপ্রিয়" },
];

export default function CommentSectionBody({
  type,
  id,
  title = "মন্তব্য ও আলোচনা",
  defaultOpen = true,
  eager = false,
  onCountChange,
}: CommentSectionBodyProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const [sort, setSort] = useState<CommentSortOption>("latest");
  const [announcement, setAnnouncement] = useState("");

  const {
    comments,
    totalComments,
    isLoading,
    isLoadingMore,
    hasMore,
    error,
    loadMore,
    retry,
    createComment,
    updateComment,
    deleteComment,
    reactToComment,
  } = useComments({
    type,
    id,
    sort,
    enabled: eager || isOpen,
  });

  useEffect(() => {
    if (!onCountChange) return;
    if (isLoading) {
      onCountChange(null, { isLoading: true, error: false });
      return;
    }
    if (error) {
      onCountChange(null, { isLoading: false, error: true });
      return;
    }
    onCountChange(totalComments, { isLoading: false, error: false });
  }, [onCountChange, isLoading, error, totalComments]);

  const handleCreateMain = useCallback(
    async (content: string) => {
      await createComment({ content });
      toast.success("আপনার মন্তব্য প্রকাশিত হয়েছে।");
      setAnnouncement("নতুন মন্তব্য যোগ হয়েছে।");
    },
    [createComment],
  );

  const handleReply = useCallback(
    async (parentId: number | string, content: string) => {
      await createComment({ content, parent_id: parentId });
      setAnnouncement("নতুন রিপ্লাই যোগ হয়েছে।");
    },
    [createComment],
  );

  const handleEdit = useCallback(
    async (commentId: number | string, content: string) => {
      await updateComment(commentId, content);
      setAnnouncement("মন্তব্য আপডেট হয়েছে।");
    },
    [updateComment],
  );

  const handleDelete = useCallback(
    async (commentId: number | string) => {
      await deleteComment(commentId);
      setAnnouncement("মন্তব্য মুছে ফেলা হয়েছে।");
    },
    [deleteComment],
  );

  return (
    <div className="rounded-2xl border border-zinc-200 bg-[var(--surface-card)] p-4 sm:p-6 dark:border-zinc-800">
      {/* Screen-reader live region */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {announcement || (error ? error.message : "")}
      </div>

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setIsOpen((v) => !v)}
          aria-expanded={isOpen}
          className="flex items-center gap-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
        >
          <MessageSquare
            className="size-5 text-[var(--accent-ink)]"
            aria-hidden="true"
          />
          <h2 className="text-base font-bold text-zinc-900 sm:text-lg dark:text-zinc-100">
            {title}
          </h2>
          <span className="rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 text-xs font-semibold tabular-nums text-[var(--accent-ink)]">
            {isLoading ? "—" : totalComments}
          </span>
          <span className="ml-1 flex size-7 items-center justify-center rounded-lg text-zinc-500 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800">
            {isOpen ? (
              <ChevronUp className="size-4" aria-hidden="true" />
            ) : (
              <ChevronDown className="size-4" aria-hidden="true" />
            )}
          </span>
        </button>

        {isOpen && (
          <div className="flex items-center gap-2">
            <label
              htmlFor={`comment-sort-${type}-${String(id)}`}
              className="text-xs font-medium text-zinc-500 dark:text-zinc-400"
            >
              সাজান:
            </label>
            <select
              id={`comment-sort-${type}-${String(id)}`}
              value={sort}
              onChange={(e) => setSort(e.target.value as CommentSortOption)}
              className="rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-xs font-medium text-zinc-800 focus:border-[var(--accent-primary)] focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {isOpen && (
        <div className="mt-5 space-y-5 border-t border-zinc-200 pt-5 dark:border-zinc-800">
          <CommentForm
            onSubmit={handleCreateMain}
            ariaLabel="নতুন মন্তব্য লিখুন"
          />

          {isLoading ? (
            <div className="space-y-3" aria-busy="true" aria-label="মন্তব্য লোড হচ্ছে">
              <div className="h-24 animate-pulse rounded-xl bg-zinc-100 dark:bg-zinc-900" />
              <div className="h-24 animate-pulse rounded-xl bg-zinc-100 dark:bg-zinc-900" />
            </div>
          ) : error ? (
            <div
              role="alert"
              className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 text-center text-sm text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400"
            >
              <p>{error.message}</p>
              <button
                type="button"
                onClick={retry}
                className="mt-2 text-xs font-semibold text-[var(--accent-ink)] underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
              >
                আবার চেষ্টা করুন
              </button>
            </div>
          ) : comments.length === 0 ? (
            <p className="py-4 text-center text-sm text-zinc-500 dark:text-zinc-400">
              এখনো কোনো মন্তব্য নেই, প্রথম মন্তব্যটি আপনি করুন
            </p>
          ) : (
            <div className="space-y-3">
              {comments.map((comment) => (
                <CommentItem
                  key={comment.id}
                  comment={comment}
                  depth={0}
                  onReply={handleReply}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                  onReact={reactToComment}
                />
              ))}

              {hasMore && (
                <div className="pt-2 text-center">
                  <button
                    type="button"
                    disabled={isLoadingMore}
                    onClick={loadMore}
                    className="inline-flex min-h-10 items-center rounded-xl border border-zinc-200 px-4 py-2 text-xs font-semibold text-zinc-700 transition-colors hover:bg-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] disabled:opacity-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                  >
                    {isLoadingMore ? "লোড হচ্ছে..." : "আরও মন্তব্য দেখুন"}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
