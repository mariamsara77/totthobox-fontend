import Link from "next/link";
import {
  ArrowBigUp,
  BookOpen,
  CheckCircle2,
  Clock,
  Eye,
  HelpCircle,
  MessageSquare,
  Paperclip,
} from "lucide-react";
import type { CommunityPost } from "@/types/community";
import {
  estimateReadingTime,
  getPostAttachments,
  getPostAuthor,
  getPostCategoryLabel,
  getPostImages,
  getPostTags,
  stripPostFormatting,
} from "@/lib/community";
import AuthorAvatar from "@/components/community/AuthorAvatar";

interface PostCardProps {
  post: CommunityPost;
  onTagClick?: (tag: string) => void;
  compact?: boolean;
}

function formatDateBn(dateStr: string): string {
  try {
    return new Intl.DateTimeFormat("bn-BD", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(new Date(dateStr));
  } catch {
    return dateStr;
  }
}

export default function PostCard({
  post,
  onTagClick,
  compact = false,
}: PostCardProps) {
  const author = getPostAuthor(post);
  const categoryLabel = getPostCategoryLabel(post);
  const tags = getPostTags(post);
  const images = getPostImages(post);
  const attachments = getPostAttachments(post);
  const isQuestion = post.type === "question";
  const isSolved = Boolean(post.is_solved || post.accepted_answer_id);
  const votesCount = post.votes_count ?? 0;
  const answersCount = post.answers_count ?? post.comments_count ?? 0;
  const viewsCount = post.views_count ?? 0;
  const readingTime =
    post.reading_time ?? estimateReadingTime(post.body || post.excerpt || "");
  const excerpt =
    post.excerpt ||
    (post.body ? stripPostFormatting(post.body).slice(0, 160) : "");

  return (
    <article className="group flex min-w-0 flex-col justify-between gap-4 rounded-2xl border border-[var(--surface-border)] bg-zinc-400/10 p-4 transition-colors hover:bg-zinc-400/15 sm:p-5">
      <div className="space-y-3">
        {/* Top Badges */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            {isQuestion ? (
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                  isSolved
                    ? "bg-[var(--status-success-soft)] text-[var(--status-success)]"
                    : "bg-[var(--status-warn-soft)] text-[var(--status-warn)]"
                }`}
              >
                {isSolved ? (
                  <>
                    <CheckCircle2 className="size-3.5" aria-hidden="true" />
                    সমাধান হয়েছে
                  </>
                ) : (
                  <>
                    <HelpCircle className="size-3.5" aria-hidden="true" />
                    উন্মুক্ত প্রশ্ন
                  </>
                )}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 text-xs font-semibold text-[var(--accent-ink)]">
                <BookOpen className="size-3.5" aria-hidden="true" />
                আর্টিকেল
              </span>
            )}

            {categoryLabel && (
              <span className="rounded-full border border-[var(--surface-border)] bg-zinc-400/15 px-2.5 py-0.5 text-xs font-medium text-zinc-700 dark:text-zinc-300">
                {categoryLabel}
              </span>
            )}
          </div>

          {!isQuestion && (
            <span className="inline-flex items-center gap-1 text-xs text-zinc-500 dark:text-zinc-400">
              <Clock className="size-3.5" aria-hidden="true" />
              {readingTime} মিনিট পাঠ
            </span>
          )}
        </div>

        {/* Title & Excerpt */}
        <div className="flex gap-4">
          <div className="min-w-0 flex-1 space-y-1.5">
            <h3 className="text-base font-semibold leading-snug text-zinc-900 transition-colors group-hover:text-[var(--accent-ink)] sm:text-lg dark:text-zinc-100">
              <Link
                href={`/community/${encodeURIComponent(post.slug)}`}
                className="focus-visible:outline-none focus-visible:underline"
              >
                {post.title}
              </Link>
            </h3>

            {!compact && excerpt && (
              <p className="line-clamp-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                {excerpt}
              </p>
            )}
          </div>

          {!compact && images.length > 0 && (
            <Link
              href={`/community/${encodeURIComponent(post.slug)}`}
              className="relative hidden size-20 shrink-0 overflow-hidden rounded-xl border border-zinc-200 sm:block dark:border-zinc-800"
              tabIndex={-1}
              aria-hidden="true"
            >
              <img
                src={images[0]}
                alt={post.title}
                width={80}
                height={80}
                loading="lazy"
                decoding="async"
                className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
              {images.length > 1 && (
                <span className="absolute right-1 bottom-1 rounded-md bg-zinc-900/75 px-1.5 py-0.5 text-xs font-semibold text-white">
                  +{images.length - 1}
                </span>
              )}
            </Link>
          )}
        </div>

        {/* Tags */}
        {!compact && tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {tags.slice(0, 5).map((tag) =>
              onTagClick ? (
                <button
                  key={tag}
                  type="button"
                  onClick={() => onTagClick(tag)}
                  className="rounded-md bg-zinc-400/15 px-2 py-0.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-[var(--accent-soft)] hover:text-[var(--accent-ink)] dark:text-zinc-300"
                >
                  #{tag}
                </button>
              ) : (
                <Link
                  key={tag}
                  href={`/community?tag=${encodeURIComponent(tag)}`}
                  className="rounded-md bg-zinc-400/15 px-2 py-0.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-[var(--accent-soft)] hover:text-[var(--accent-ink)] dark:text-zinc-300"
                >
                  #{tag}
                </Link>
              ),
            )}
          </div>
        )}
      </div>

      {/* Footer Metadata */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--surface-border)] pt-3 text-xs text-zinc-500 dark:text-zinc-400">
        <div className="flex items-center gap-2">
          <AuthorAvatar
            name={author.name}
            avatarUrl={author.avatar_url}
            sizeClass="size-6"
            textClass="text-xs font-semibold"
          />
          <span className="font-medium text-zinc-700 dark:text-zinc-300">
            {author.name}
          </span>
          <span aria-hidden="true">·</span>
          <time dateTime={post.created_at}>{formatDateBn(post.created_at)}</time>
        </div>

        <div className="flex items-center gap-3 tabular-nums">
          {attachments.length > 0 && (
            <span className="inline-flex items-center gap-1" title="সংযুক্ত ফাইল">
              <Paperclip className="size-3.5" aria-hidden="true" />
              {attachments.length}
            </span>
          )}
          <span className="inline-flex items-center gap-1" title="ভোট">
            <ArrowBigUp className="size-4" aria-hidden="true" />
            {votesCount}
          </span>
          <span className="inline-flex items-center gap-1" title="উত্তর ও মন্তব্য">
            <MessageSquare className="size-3.5" aria-hidden="true" />
            {answersCount}
          </span>
          <span className="inline-flex items-center gap-1" title="দেখা হয়েছে">
            <Eye className="size-3.5" aria-hidden="true" />
            {viewsCount}
          </span>
        </div>
      </div>
    </article>
  );
}
