"use client";

import { memo, useState } from "react";
import toast from "react-hot-toast";
import {
  ChevronDown,
  ChevronRight,
  CornerDownRight,
  Pencil,
  ThumbsDown,
  ThumbsUp,
  Trash2,
} from "lucide-react";
import { COMMENT_MAX_DEPTH } from "@/config/commentables";
import { useAuth } from "@/context/AuthContext";
import { CommentForm } from "@/components/comments/CommentForm";
import type { Comment, CommentReactions } from "@/types/comments";

const rtf =
  typeof Intl !== "undefined" && typeof Intl.RelativeTimeFormat === "function"
    ? new Intl.RelativeTimeFormat("bn", { numeric: "auto" })
    : null;

function formatRelativeTimeBn(dateStr: string): string {
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return dateStr;

  const diffSeconds = Math.round((date.getTime() - Date.now()) / 1000);
  const absSeconds = Math.abs(diffSeconds);

  if (!rtf) {
    return date.toLocaleDateString("bn-BD");
  }

  if (absSeconds < 60) {
    return rtf.format(diffSeconds, "second");
  }
  const diffMinutes = Math.round(diffSeconds / 60);
  if (Math.abs(diffMinutes) < 60) {
    return rtf.format(diffMinutes, "minute");
  }
  const diffHours = Math.round(diffMinutes / 60);
  if (Math.abs(diffHours) < 24) {
    return rtf.format(diffHours, "hour");
  }
  const diffDays = Math.round(diffHours / 24);
  if (Math.abs(diffDays) < 30) {
    return rtf.format(diffDays, "day");
  }
  const diffMonths = Math.round(diffDays / 30);
  if (Math.abs(diffMonths) < 12) {
    return rtf.format(diffMonths, "month");
  }
  const diffYears = Math.round(diffMonths / 12);
  return rtf.format(diffYears, "year");
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0].slice(0, 1)}${parts[1].slice(0, 1)}`.toUpperCase();
}

export interface CommentItemProps {
  comment: Comment;
  depth?: number;
  onReply: (parentId: number | string, content: string) => Promise<void>;
  onEdit: (commentId: number | string, content: string) => Promise<void>;
  onDelete: (commentId: number | string) => Promise<void>;
  onReact: (
    commentId: number | string,
    currentReactions: CommentReactions,
    reaction: "like" | "dislike",
  ) => Promise<void>;
}

function CommentItemInner({
  comment,
  depth = 0,
  onReply,
  onEdit,
  onDelete,
  onReact,
}: CommentItemProps) {
  const { isLoggedIn } = useAuth();
  const [replyOpen, setReplyOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [repliesCollapsed, setRepliesCollapsed] = useState(false);

  const authorName = comment.user?.name || "তথ্যবক্স সদস্য";
  const avatarUrl = comment.user?.avatar ?? comment.user?.avatar_url ?? null;
  const hasReplies = comment.replies.length > 0;
  const effectiveDepth = Math.min(depth, COMMENT_MAX_DEPTH);

  const canReply =
    isLoggedIn &&
    comment.permissions.can_reply &&
    effectiveDepth < COMMENT_MAX_DEPTH;
  const canEdit = isLoggedIn && comment.permissions.can_edit;
  const canDelete = isLoggedIn && comment.permissions.can_delete;

  const handleReplySubmit = async (content: string) => {
    await onReply(comment.id, content);
    setReplyOpen(false);
    setRepliesCollapsed(false);
    toast.success("আপনার রিপ্লাই যোগ হয়েছে।");
  };

  const handleEditSubmit = async (content: string) => {
    await onEdit(comment.id, content);
    setEditOpen(false);
    toast.success("মন্তব্যটি আপডেট হয়েছে।");
  };

  const handleConfirmDelete = async () => {
    if (deleting) return;
    setDeleting(true);
    try {
      await onDelete(comment.id);
      toast.success("মন্তব্যটি মুছে ফেলা হয়েছে।");
    } finally {
      setDeleting(false);
      setConfirmDelete(false);
    }
  };

  return (
    <article
      aria-label={`${authorName}-এর মন্তব্য`}
      className={
        effectiveDepth > 0
          ? "mt-3 border-l-2 border-zinc-200 pl-2.5 sm:pl-4 dark:border-zinc-800"
          : "rounded-xl border border-zinc-200 bg-[var(--surface-card)] p-3.5 sm:p-4 dark:border-zinc-800"
      }
    >
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt={authorName}
              loading="lazy"
              className="size-7 shrink-0 rounded-full object-cover"
            />
          ) : (
            <span
              aria-hidden="true"
              className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[11px] font-semibold text-[var(--accent-ink)]"
            >
              {getInitials(authorName)}
            </span>
          )}

          <div className="flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-0.5">
            <span className="truncate font-semibold text-zinc-900 dark:text-zinc-100">
              {authorName}
            </span>
            <span aria-hidden="true">·</span>
            <time
              dateTime={comment.created_at}
              title={new Date(comment.created_at).toLocaleString("bn-BD")}
            >
              {formatRelativeTimeBn(comment.created_at)}
            </time>
            {comment.is_edited && (
              <span className="rounded-md bg-zinc-100 px-1.5 py-0.5 text-[10px] font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
                সম্পাদিত
              </span>
            )}
          </div>
        </div>

        {(canEdit || canDelete) && (
          <div className="flex items-center gap-1">
            {canEdit && (
              <button
                type="button"
                onClick={() => {
                  setEditOpen((v) => !v);
                  setReplyOpen(false);
                  setConfirmDelete(false);
                }}
                aria-label="মন্তব্য সম্পাদনা করুন"
                className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
              >
                <Pencil className="size-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">সম্পাদনা</span>
              </button>
            )}
            {canDelete && (
              <button
                type="button"
                disabled={deleting}
                onClick={() => {
                  setConfirmDelete((v) => !v);
                  setEditOpen(false);
                }}
                aria-label="মন্তব্য মুছুন"
                className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-[var(--status-danger)] transition-colors hover:bg-[var(--status-danger-soft)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--status-danger)] disabled:opacity-50"
              >
                <Trash2 className="size-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">মুছুন</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* Delete Confirmation Bar */}
      {confirmDelete && (
        <div
          role="alert"
          className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-red-200 bg-red-50/70 px-3 py-2 text-xs dark:border-red-900/50 dark:bg-red-950/30"
        >
          <span className="font-medium text-red-700 dark:text-red-300">
            মন্তব্যটি{hasReplies ? " এবং এর সব রিপ্লাই" : ""} মুছে ফেলতে চান?
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={deleting}
              onClick={() => void handleConfirmDelete()}
              className="rounded-md bg-[var(--status-danger)] px-2.5 py-1 font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {deleting ? "মুছছে..." : "হ্যাঁ, মুছুন"}
            </button>
            <button
              type="button"
              disabled={deleting}
              onClick={() => setConfirmDelete(false)}
              className="rounded-md px-2 py-1 font-medium text-zinc-600 hover:bg-zinc-200/60 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              বাতিল
            </button>
          </div>
        </div>
      )}

      {/* Body or Inline Edit Form */}
      {editOpen ? (
        <div className="mt-3">
          <CommentForm
            initialValue={comment.content}
            onSubmit={handleEditSubmit}
            submitLabel="সংরক্ষণ করুন"
            submittingLabel="সংরক্ষণ হচ্ছে..."
            onCancel={() => setEditOpen(false)}
            autoFocus
            compact
            ariaLabel="মন্তব্য সম্পাদনা করুন"
          />
        </div>
      ) : (
        <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-relaxed text-zinc-800 dark:text-zinc-200">
          {comment.content}
        </p>
      )}

      {/* Action Bar: Reactions + Reply + Thread Toggle */}
      <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs">
        <button
          type="button"
          onClick={() => void onReact(comment.id, comment.reactions, "like")}
          aria-pressed={comment.reactions.my_reaction === "like"}
          aria-label={`লাইক (${comment.reactions.likes})`}
          className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] ${
            comment.reactions.my_reaction === "like"
              ? "bg-[var(--accent-soft)] text-[var(--accent-ink)]"
              : "text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
          }`}
        >
          <ThumbsUp className="size-3.5" aria-hidden="true" />
          <span className="tabular-nums">{comment.reactions.likes}</span>
        </button>

        <button
          type="button"
          onClick={() => void onReact(comment.id, comment.reactions, "dislike")}
          aria-pressed={comment.reactions.my_reaction === "dislike"}
          aria-label={`ডিসলাইক (${comment.reactions.dislikes})`}
          className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] ${
            comment.reactions.my_reaction === "dislike"
              ? "bg-[var(--status-danger-soft)] text-[var(--status-danger)]"
              : "text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
          }`}
        >
          <ThumbsDown className="size-3.5" aria-hidden="true" />
          <span className="tabular-nums">{comment.reactions.dislikes}</span>
        </button>

        {canReply && (
          <button
            type="button"
            onClick={() => {
              setReplyOpen((v) => !v);
              setEditOpen(false);
            }}
            aria-expanded={replyOpen}
            className="inline-flex items-center gap-1 rounded-lg px-2 py-1 font-medium text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-[var(--accent-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] dark:text-zinc-400 dark:hover:bg-zinc-800"
          >
            <CornerDownRight className="size-3.5" aria-hidden="true" />
            রিপ্লাই
          </button>
        )}

        {hasReplies && (
          <button
            type="button"
            onClick={() => setRepliesCollapsed((v) => !v)}
            aria-expanded={!repliesCollapsed}
            className="ml-auto inline-flex items-center gap-1 rounded-lg px-2 py-1 font-medium text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
          >
            {repliesCollapsed ? (
              <>
                <ChevronRight className="size-3.5" aria-hidden="true" />
                <span>রিপ্লাই দেখুন ({comment.replies.length})</span>
              </>
            ) : (
              <>
                <ChevronDown className="size-3.5" aria-hidden="true" />
                <span>রিপ্লাই লুকান ({comment.replies.length})</span>
              </>
            )}
          </button>
        )}
      </div>

      {/* Inline Reply Form */}
      {replyOpen && (
        <div className="mt-3">
          <CommentForm
            onSubmit={handleReplySubmit}
            placeholder={`${authorName}-কে রিপ্লাই লিখুন...`}
            submitLabel="রিপ্লাই পাঠান"
            submittingLabel="পাঠানো হচ্ছে..."
            onCancel={() => setReplyOpen(false)}
            autoFocus
            compact
            ariaLabel={`${authorName}-কে রিপ্লাই লিখুন`}
          />
        </div>
      )}

      {/* Recursive Replies (up to depth 3) */}
      {hasReplies &&
        !repliesCollapsed &&
        effectiveDepth < COMMENT_MAX_DEPTH && (
          <div className="mt-2 space-y-2">
            {comment.replies.map((reply) => (
              <CommentItem
                key={reply.id}
                comment={reply}
                depth={effectiveDepth + 1}
                onReply={onReply}
                onEdit={onEdit}
                onDelete={onDelete}
                onReact={onReact}
              />
            ))}
          </div>
        )}
    </article>
  );
}

export const CommentItem = memo(CommentItemInner);
