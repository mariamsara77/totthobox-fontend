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
import CardThumb from "@/components/CardThumb";

interface PostCardProps {
  post: CommunityPost;
  onTagClick?: (tag: string) => void;
  compact?: boolean;
  priority?: boolean;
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
  compact = false,
  priority = false,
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
    <Link
      href={`/community/${encodeURIComponent(post.slug)}`}
      className="group flex h-full min-w-0 flex-col overflow-hidden rounded-[var(--radius-lg)] border border-[var(--surface-border)] bg-zinc-400/10 transition-colors hover:bg-zinc-400/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface-bg)] motion-reduce:transition-none"
    >
      {!compact && (
        <div className="relative aspect-video w-full shrink-0 overflow-hidden bg-zinc-400/15">
          <CardThumb
            imageUrl={images[0] || null}
            html={post.body}
            title={post.title}
            section={isQuestion ? "প্রশ্নোত্তর" : "কমিউনিটি আর্টিকেল"}
            priority={priority}
            className="transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transition-none"
          />
          {images.length > 1 && (
            <span className="absolute right-2 bottom-2 rounded-md bg-zinc-900/75 px-1.5 py-0.5 text-xs font-semibold text-white">
              +{images.length - 1}
            </span>
          )}
        </div>
      )}

      <div className="flex flex-1 flex-col gap-3 p-4">
        {/* Top Badges */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {isQuestion ? (
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold ${
                  isSolved
                    ? "bg-[var(--status-success-soft)] text-[var(--status-success)]"
                    : "bg-[var(--status-warn-soft)] text-[var(--status-warn)]"
                }`}
              >
                {isSolved ? (
                  <>
                    <CheckCircle2 className="size-3.5" aria-hidden="true" />
                    সমাধান
                  </>
                ) : (
                  <>
                    <HelpCircle className="size-3.5" aria-hidden="true" />
                    প্রশ্ন
                  </>
                )}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-[var(--accent-soft)] px-2 py-0.5 text-xs font-semibold text-[var(--accent-ink)]">
                <BookOpen className="size-3.5" aria-hidden="true" />
                আর্টিকেল
              </span>
            )}

            {categoryLabel && (
              <span className="rounded-full border border-[var(--surface-border)] bg-zinc-400/15 px-2 py-0.5 text-xs font-medium text-zinc-700 dark:text-zinc-300">
                {categoryLabel}
              </span>
            )}
          </div>

          {!isQuestion && (
            <span className="inline-flex items-center gap-1 text-xs text-zinc-500 dark:text-zinc-400">
              <Clock className="size-3" aria-hidden="true" />
              {readingTime} মি.
            </span>
          )}
        </div>

        {/* Title & Excerpt */}
        <div className="space-y-1.5">
          <h3 className="line-clamp-2 text-base font-semibold leading-snug text-zinc-900 transition-colors group-hover:text-[var(--accent-ink)] dark:text-zinc-100">
            {post.title}
          </h3>

          {!compact && excerpt && (
            <p className="line-clamp-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              {excerpt}
            </p>
          )}
        </div>

        {/* Tags (non-interactive pills so entire card stays one valid <a>) */}
        {!compact && tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="rounded-md bg-zinc-400/15 px-2 py-0.5 text-xs font-medium text-zinc-700 dark:text-zinc-300"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}

        {/* Footer Metadata */}
        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-zinc-400/15 pt-2.5 text-xs text-zinc-500 dark:text-zinc-400">
          <div className="flex min-w-0 items-center gap-1.5">
            <AuthorAvatar
              name={author.name}
              avatarUrl={author.avatar_url}
              sizeClass="size-5"
              textClass="text-xs font-semibold"
            />
            <span className="truncate font-medium text-zinc-700 dark:text-zinc-300">
              {author.name}
            </span>
            <span aria-hidden="true">·</span>
            <time dateTime={post.created_at} className="shrink-0">
              {formatDateBn(post.created_at)}
            </time>
          </div>

          <div className="flex items-center gap-2.5 tabular-nums">
            {attachments.length > 0 && (
              <span className="inline-flex items-center gap-0.5" title="সংযুক্ত ফাইল">
                <Paperclip className="size-3" aria-hidden="true" />
                {attachments.length}
              </span>
            )}
            <span className="inline-flex items-center gap-0.5" title="ভোট">
              <ArrowBigUp className="size-3.5" aria-hidden="true" />
              {votesCount}
            </span>
            <span className="inline-flex items-center gap-0.5" title="উত্তর ও মন্তব্য">
              <MessageSquare className="size-3" aria-hidden="true" />
              {answersCount}
            </span>
            <span className="inline-flex items-center gap-0.5" title="দেখা হয়েছে">
              <Eye className="size-3" aria-hidden="true" />
              {viewsCount}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
