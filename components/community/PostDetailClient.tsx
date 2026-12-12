"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import toast from "react-hot-toast";
import Lightbox from "yet-another-react-lightbox";
import Zoom from "yet-another-react-lightbox/plugins/zoom";
import Counter from "yet-another-react-lightbox/plugins/counter";
import "yet-another-react-lightbox/styles.css";
import "yet-another-react-lightbox/plugins/counter.css";
import MediaGallery from "@/components/MediaGallery";
import CommentSection from "@/components/comments/CommentSection";
import { COMMENTABLE_TYPES } from "@/config/commentables";
import {
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Clock,
  CornerDownRight,
  Download,
  Edit3,
  Eye,
  FileText,
  HelpCircle,
  Lock,
  MessageSquare,
  Paperclip,
  Send,
  Share2,
  Trash2,
} from "lucide-react";
import VoteControls from "@/components/community/VoteControls";
import AuthorAvatar from "@/components/community/AuthorAvatar";
import ReportContentButton from "@/components/community/ReportContentButton";
import { checkClientAntiSpam, recordClientSubmit } from "@/lib/anti-spam";
import { useTrackView } from "@/components/tracking/ViewCounter";
import { useAuth } from "@/context/AuthContext";
import { useAuthModal } from "@/context/AuthModalContext";
import {
  acceptCommunityAnswer,
  createCommunityAnswer,
  deleteCommunityAnswer,
  deleteCommunityPost,
  estimateReadingTime,
  fetchCommunityPostBySlug,
  getPostAttachments,
  getPostAuthor,
  getPostCategoryLabel,
  getPostImages,
  getPostTags,
  sanitizeCommunityHtml,
  updateCommunityAnswer,
} from "@/lib/community";
import type { CommunityAnswer, CommunityPost } from "@/types/community";
import type { Creator } from "@/types/creator";

interface PostDetailClientProps {
  initialPost: CommunityPost;
  creators?: Creator[];
}

const READER_MARKDOWN_COMPONENTS: Components = {
  h1: ({ children }) => (
    <h2 className="mt-7 mb-3 text-2xl font-bold leading-snug text-zinc-900 dark:text-zinc-50">
      {children}
    </h2>
  ),
  h2: ({ children }) => (
    <h2 className="mt-6 mb-2.5 border-b border-zinc-200 pb-1.5 text-xl font-bold leading-snug text-zinc-900 dark:border-zinc-800 dark:text-zinc-100">
      {children}
    </h2>
  ),
  h3: ({ children }) => (
    <h3 className="mt-5 mb-2 text-lg font-semibold leading-snug text-zinc-900 dark:text-zinc-100">
      {children}
    </h3>
  ),
  p: ({ children }) => (
    <p className="my-3.5 text-base leading-8 text-zinc-800 dark:text-zinc-200">
      {children}
    </p>
  ),
  ul: ({ children }) => (
    <ul className="my-3.5 list-disc space-y-1.5 pl-6 text-base leading-7 text-zinc-800 dark:text-zinc-200">
      {children}
    </ul>
  ),
  ol: ({ children }) => (
    <ol className="my-3.5 list-decimal space-y-1.5 pl-6 text-base leading-7 text-zinc-800 dark:text-zinc-200">
      {children}
    </ol>
  ),
  blockquote: ({ children }) => (
    <blockquote className="my-4 rounded-r-xl border-l-4 border-[var(--accent-primary)] bg-[var(--accent-soft)] px-4 py-2.5 text-sm italic text-zinc-700 dark:text-zinc-300">
      {children}
    </blockquote>
  ),
  pre: ({ children }) => (
    <pre className="my-4 overflow-x-auto rounded-xl border border-zinc-200 bg-zinc-900 p-4 text-xs leading-relaxed text-zinc-100 dark:border-zinc-700">
      {children}
    </pre>
  ),
  code: ({ className, children, ...props }) => {
    const isBlock = Boolean(className?.includes("language-"));
    if (isBlock) {
      return (
        <code className={className} {...props}>
          {children}
        </code>
      );
    }
    return (
      <code
        className="rounded-md bg-zinc-100 px-1.5 py-0.5 font-mono text-xs text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100"
        {...props}
      >
        {children}
      </code>
    );
  },
  a: ({ href, children }) => (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer nofollow ugc"
      className="font-medium text-[var(--accent-ink)] underline underline-offset-4 hover:opacity-85"
    >
      {children}
    </a>
  ),
  table: ({ children }) => (
    <div className="my-4 overflow-x-auto rounded-xl border border-zinc-200 dark:border-zinc-800">
      <table className="w-full border-collapse text-left text-sm">
        {children}
      </table>
    </div>
  ),
  th: ({ children }) => (
    <th className="border-b border-zinc-200 bg-zinc-50 px-3 py-2 font-semibold text-zinc-900 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100">
      {children}
    </th>
  ),
  td: ({ children }) => (
    <td className="border-b border-zinc-100 px-3 py-2 text-zinc-700 dark:border-zinc-800/70 dark:text-zinc-300">
      {children}
    </td>
  ),
};

function formatDateBn(dateStr: string): string {
  try {
    return new Intl.DateTimeFormat("bn-BD", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(new Date(dateStr));
  } catch {
    return dateStr;
  }
}

/* ═══════════════════════════════════════════════════════
   AnswerItem — completely unchanged from original
   ═══════════════════════════════════════════════════════ */

interface AnswerItemProps {
  answer: CommunityAnswer;
  post: CommunityPost;
  isPostAuthor: boolean;
  currentUserId?: number;
  isLoggedIn: boolean;
  onRefresh: () => Promise<void>;
  depth?: number;
}

function AnswerItem({
  answer,
  post,
  isPostAuthor,
  currentUserId,
  isLoggedIn,
  onRefresh,
  depth = 0,
}: AnswerItemProps) {
  const { requireAuth } = useAuthModal();
  const [replyOpen, setReplyOpen] = useState(false);
  const [replyBody, setReplyBody] = useState("");
  const [replySubmitting, setReplySubmitting] = useState(false);

  const [editing, setEditing] = useState(false);
  const [editBody, setEditBody] = useState(answer.body);
  const [editSubmitting, setEditSubmitting] = useState(false);

  const author = getPostAuthor(answer);
  const isOwner = Boolean(currentUserId && author.id === currentUserId);
  const isAccepted = Boolean(
    answer.is_accepted || post.accepted_answer_id === answer.id,
  );
  const isQuestion = post.type === "question";
  const answerSlug =
    typeof answer.slug === "string" ? answer.slug.trim() : "";
  const liveAnswerViews = useTrackView({
    type: "community_answer",
    slug: answerSlug,
    initial: answer.views_count ?? 0,
    enabled: Boolean(answerSlug),
  });

  const handleReplySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!requireAuth(undefined, "রিপ্লাই দিতে অনুগ্রহ করে লগইন করুন।")) return;
    if (!replyBody.trim() || replySubmitting) return;

    setReplySubmitting(true);
    try {
      await createCommunityAnswer(post.id, {
        body: replyBody.trim(),
        parent_id: answer.id,
      });
      setReplyBody("");
      setReplyOpen(false);
      toast.success("আপনার রিপ্লাই যোগ হয়েছে।");
      await onRefresh();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "রিপ্লাই পাঠানো যায়নি।",
      );
    } finally {
      setReplySubmitting(false);
    }
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editBody.trim() || editSubmitting) return;
    setEditSubmitting(true);
    try {
      await updateCommunityAnswer(answer.id, editBody.trim());
      setEditing(false);
      toast.success("উত্তর আপডেট করা হয়েছে।");
      await onRefresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "আপডেট করা যায়নি।");
    } finally {
      setEditSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("আপনি কি নিশ্চিতভাবে এই উত্তরটি মুছে ফেলতে চান?")) {
      return;
    }
    try {
      await deleteCommunityAnswer(answer.id);
      toast.success("উত্তর মুছে ফেলা হয়েছে।");
      await onRefresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "মুছে ফেলা যায়নি।");
    }
  };

  const handleAccept = async () => {
    try {
      await acceptCommunityAnswer(post.id, answer.id);
      toast.success("গৃহীত উত্তর হিসেবে চিহ্নিত করা হয়েছে।");
      await onRefresh();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "উত্তর গ্রহণ করা যায়নি।",
      );
    }
  };

  return (
    <div
      className={`rounded-2xl border p-4 sm:p-5 ${
        isAccepted
          ? "border-[var(--status-success)] bg-[var(--status-success-soft)]"
          : "border-zinc-200 bg-[var(--surface-card)] dark:border-zinc-800"
      } ${depth > 0 ? "mt-3 ml-4 sm:ml-8" : ""}`}
    >
      {isAccepted && (
        <div className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-[var(--status-success)] px-3 py-1 text-xs font-semibold text-white">
          <CheckCircle2 className="size-3.5" aria-hidden="true" />
          গৃহীত উত্তর (Accepted Answer)
        </div>
      )}

      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5 text-xs text-zinc-500 dark:text-zinc-400">
          <AuthorAvatar
            name={author.name}
            avatarUrl={author.avatar_url}
            sizeClass="size-7"
            textClass="text-xs font-semibold"
          />
          <div>
            <span className="font-semibold text-zinc-800 dark:text-zinc-200">
              {author.name}
            </span>
            <span className="mx-1.5" aria-hidden="true">
              ·
            </span>
            <time dateTime={answer.created_at}>
              {formatDateBn(answer.created_at)}
            </time>
            {answerSlug && (
              <>
                <span className="mx-1.5" aria-hidden="true">
                  ·
                </span>
                <span className="inline-flex items-center gap-1">
                  <Eye className="size-3.5" aria-hidden="true" />
                  {liveAnswerViews}
                </span>
              </>
            )}
          </div>
        </div>

        <VoteControls
          targetType="answer"
          targetId={answer.id}
          initialVotes={answer.votes_count ?? 0}
          initialUserVote={answer.user_vote ?? 0}
        />
      </div>

      <div className="mt-3">
        {editing ? (
          <form onSubmit={handleEditSubmit} className="space-y-3">
            <textarea
              value={editBody}
              onChange={(e) => setEditBody(e.target.value)}
              rows={4}
              className="w-full rounded-xl border border-zinc-200 bg-zinc-50 p-3 text-sm text-zinc-900 focus:border-[var(--accent-primary)] focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
            />
            <div className="flex items-center gap-2">
              <button
                type="submit"
                disabled={editSubmitting}
                className="rounded-lg bg-[var(--accent-primary)] px-3.5 py-1.5 text-xs font-semibold text-[var(--accent-foreground)] hover:bg-[var(--accent-hover)] disabled:opacity-60"
              >
                {editSubmitting ? "সংরক্ষণ হচ্ছে..." : "সংরক্ষণ করুন"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditing(false);
                  setEditBody(answer.body);
                }}
                className="rounded-lg border border-zinc-200 px-3.5 py-1.5 text-xs font-medium text-zinc-600 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
              >
                বাতিল
              </button>
            </div>
          </form>
        ) : (
          <div className="prose prose-sm max-w-none text-zinc-800 dark:prose-invert dark:text-zinc-200">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {answer.body}
            </ReactMarkdown>
          </div>
        )}
      </div>

      {/* Action Row */}
      <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-zinc-200/70 pt-2.5 text-xs dark:border-zinc-800">
        {depth < 2 && (
          <button
            type="button"
            onClick={() => {
              if (!isLoggedIn) {
                requireAuth(
                  () => setReplyOpen(true),
                  "রিপ্লাই দিতে অনুগ্রহ করে লগইন করুন।",
                );
                return;
              }
              setReplyOpen((v) => !v);
            }}
            className="inline-flex items-center gap-1 font-medium text-zinc-600 hover:text-[var(--accent-ink)] dark:text-zinc-400"
          >
            <CornerDownRight className="size-3.5" aria-hidden="true" />
            রিপ্লাই দিন
          </button>
        )}

        {isQuestion && isPostAuthor && !isAccepted && depth === 0 && (
          <button
            type="button"
            onClick={handleAccept}
            className="inline-flex items-center gap-1 font-semibold text-[var(--status-success)] hover:underline"
          >
            <CheckCircle2 className="size-3.5" aria-hidden="true" />
            সঠিক উত্তর হিসেবে গ্রহণ করুন
          </button>
        )}

        {isOwner && !editing && (
          <>
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="inline-flex items-center gap-1 font-medium text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
            >
              <Edit3 className="size-3.5" aria-hidden="true" />
              সম্পাদনা
            </button>
            <button
              type="button"
              onClick={handleDelete}
              className="inline-flex items-center gap-1 font-medium text-[var(--status-danger)] hover:underline"
            >
              <Trash2 className="size-3.5" aria-hidden="true" />
              মুছুন
            </button>
          </>
        )}
        <ReportContentButton
          targetType="answer"
          targetId={answer.id}
          compact
        />
      </div>

      {/* Nested Reply Form */}
      {replyOpen && (
        <form onSubmit={handleReplySubmit} className="mt-3 space-y-2.5">
          <textarea
            value={replyBody}
            onChange={(e) => setReplyBody(e.target.value)}
            rows={3}
            placeholder="আপনার রিপ্লাই লিখুন..."
            className="w-full rounded-xl border border-zinc-200 bg-zinc-50 p-3 text-sm text-zinc-900 focus:border-[var(--accent-primary)] focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
          />
          <div className="flex items-center gap-2">
            <button
              type="submit"
              disabled={replySubmitting || !replyBody.trim()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-3.5 py-1.5 text-xs font-semibold text-[var(--accent-foreground)] hover:bg-[var(--accent-hover)] disabled:opacity-50"
            >
              <Send className="size-3.5" aria-hidden="true" />
              {replySubmitting ? "পাঠানো হচ্ছে..." : "রিপ্লাই পাঠান"}
            </button>
            <button
              type="button"
              onClick={() => setReplyOpen(false)}
              className="rounded-lg px-3 py-1.5 text-xs font-medium text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
            >
              বাতিল
            </button>
          </div>
        </form>
      )}

      {/* Nested Replies */}
      {Array.isArray(answer.replies) && answer.replies.length > 0 && (
        <div className="mt-2">
          {answer.replies.map((reply) => (
            <AnswerItem
              key={reply.id}
              answer={reply}
              post={post}
              isPostAuthor={isPostAuthor}
              currentUserId={currentUserId}
              isLoggedIn={isLoggedIn}
              onRefresh={onRefresh}
              depth={depth + 1}
            />
          ))}
        </div>
      )}

      {depth === 0 && answer.id ? (
        <CommentSection
          type={COMMENTABLE_TYPES.COMMUNITY_ANSWER}
          id={answer.id}
          title="উত্তরের মন্তব্য"
          defaultOpen={false}
          className="mt-3"
        />
      ) : null}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════
   PostDetailClient — redesigned with right sidebar
   ═══════════════════════════════════════════════════════ */

export default function PostDetailClient({
  initialPost,
  creators,
}: PostDetailClientProps) {
  const router = useRouter();
  const { user, isLoggedIn } = useAuth();
  const { openLoginModal, requireAuth } = useAuthModal();

  const [post, setPost] = useState<CommunityPost>(initialPost);
  const [newAnswer, setNewAnswer] = useState("");
  const [answerHoneypot, setAnswerHoneypot] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [inlineLightboxSrc, setInlineLightboxSrc] = useState<string | null>(
    null,
  );
  const [articleCommentCount, setArticleCommentCount] = useState<number | null>(
    null,
  );
  const [articleCommentError, setArticleCommentError] = useState(false);

  const handleCommentCountChange = useCallback(
    (count: number | null, meta: { isLoading: boolean; error: boolean }) => {
      setArticleCommentCount(count);
      setArticleCommentError(meta.error);
    },
    [],
  );

  const fallbackAuthor = getPostAuthor(post);
  const primaryCreator =
    Array.isArray(creators) && creators.length > 0 ? creators[0] : null;
  const author = primaryCreator
    ? {
        id: primaryCreator.id,
        name: primaryCreator.name || fallbackAuthor.name,
        slug: primaryCreator.slug || fallbackAuthor.slug,
        avatar_url: primaryCreator.avatar_url || fallbackAuthor.avatar_url,
      }
    : fallbackAuthor;
  const categoryLabel = getPostCategoryLabel(post);
  const tags = getPostTags(post);
  const images = getPostImages(post);
  const attachments = getPostAttachments(post);
  const isQuestion = post.type === "question";
  const isSolved = Boolean(post.is_solved || post.accepted_answer_id);
  const isPostAuthor = Boolean(user && author.id === user.id);
  const readingTime =
    post.reading_time_minutes ??
    post.reading_time ??
    estimateReadingTime(post.body || "");
  const publishedDate = post.published_at || post.created_at;
  const answers = Array.isArray(post.answers) ? post.answers : [];
  const liveViewsCount = useTrackView({
    type: "community_post",
    slug: post.slug,
    initial: post.views_count ?? 0,
  });

  const refreshPost = async () => {
    try {
      const updated = await fetchCommunityPostBySlug(post.slug);
      setPost(updated);
    } catch {
      // Keep current state if background refresh fails
    }
  };

  const handleAnswerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !requireAuth(undefined, "উত্তর বা মন্তব্য করতে অনুগ্রহ করে লগইন করুন।")
    ) {
      return;
    }
    if (!newAnswer.trim() || submitting) return;

    const spamError = checkClientAntiSpam({
      honeypotValue: answerHoneypot,
      actionKey: "community_answer",
      cooldownMs: 15_000,
      text: newAnswer,
      minLength: 15,
      maxExternalLinks: 2,
    });
    if (spamError) {
      toast.error(spamError);
      return;
    }

    setSubmitting(true);
    try {
      await createCommunityAnswer(post.id, { body: newAnswer.trim() });
      recordClientSubmit("community_answer");
      setNewAnswer("");
      toast.success(
        isQuestion ? "আপনার উত্তর যোগ হয়েছে!" : "আপনার মন্তব্য যোগ হয়েছে!",
      );
      await refreshPost();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "উত্তর জমা দেওয়া যায়নি।",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeletePost = async () => {
    if (!window.confirm("আপনি কি নিশ্চিতভাবে এই পোস্টটি মুছে ফেলতে চান?")) {
      return;
    }
    try {
      await deleteCommunityPost(post.id);
      toast.success("পোস্টটি মুছে ফেলা হয়েছে।");
      router.push("/community");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "পোস্টটি মুছে ফেলা যায়নি।",
      );
    }
  };

  const handleShare = async () => {
    const url = typeof window !== "undefined" ? window.location.href : "";
    try {
      if (navigator.share) {
        await navigator.share({ title: post.title, url });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(url);
        toast.success("লিংক কপি করা হয়েছে!");
      }
    } catch {
      // Ignore share cancellation
    }
  };

  /* ─── Render post body ─── */
  const renderBody = () => {
    const fullBody = (post.body || "").trim();
    const isHtmlContent =
      /<\/?(?:p|h[1-6]|div|ul|ol|li|blockquote|pre|table|thead|tbody|tr|th|td|br|hr|strong|b|em|i|u|s|del|code|span|a|img)\b[^>]*>/i.test(
        fullBody,
      ) && !fullBody.includes("```");

    if (!fullBody) {
      return (
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          এই পোস্টের বিস্তারিত বিবরণ এখনো যোগ করা হয়নি।
        </p>
      );
    }

    if (isHtmlContent) {
      const safeHtml = sanitizeCommunityHtml(fullBody);
      return (
        <div
          className="prose max-w-none space-y-4 text-base leading-8 text-zinc-800 dark:prose-invert dark:text-zinc-200 [&_a]:font-medium [&_a]:text-[var(--accent-ink)] [&_a]:underline [&_a]:underline-offset-4 [&_blockquote]:my-4 [&_blockquote]:rounded-r-xl [&_blockquote]:border-l-4 [&_blockquote]:border-[var(--accent-primary)] [&_blockquote]:bg-[var(--accent-soft)] [&_blockquote]:px-4 [&_blockquote]:py-2.5 [&_code]:rounded-md [&_code]:bg-zinc-100 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-xs [&_h1]:mt-7 [&_h1]:mb-3 [&_h1]:text-2xl [&_h1]:font-bold [&_h2]:mt-6 [&_h2]:mb-2.5 [&_h2]:border-b [&_h2]:border-zinc-200 [&_h2]:pb-1.5 [&_h2]:text-xl [&_h2]:font-bold [&_h3]:mt-5 [&_h3]:mb-2 [&_h3]:text-lg [&_h3]:font-semibold [&_hr]:my-6 [&_hr]:border-zinc-200 [&_img]:my-4 [&_img]:h-auto [&_img]:max-w-full [&_img]:rounded-xl [&_ol]:my-3 [&_ol]:list-decimal [&_ol]:pl-6 [&_pre]:my-4 [&_pre]:overflow-x-auto [&_pre]:rounded-xl [&_pre]:border [&_pre]:border-zinc-200 [&_pre]:bg-zinc-900 [&_pre]:p-4 [&_pre]:text-xs [&_pre]:text-zinc-100 [&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_table]:my-4 [&_table]:w-full [&_table]:border-collapse [&_td]:border [&_td]:border-zinc-200 [&_td]:px-3 [&_td]:py-2 [&_td]:text-sm [&_th]:border [&_th]:border-zinc-200 [&_th]:bg-zinc-50 [&_th]:px-3 [&_th]:py-2 [&_th]:text-left [&_th]:text-sm [&_th]:font-semibold [&_ul]:my-3 [&_ul]:list-disc [&_ul]:pl-6 dark:[&_code]:bg-zinc-800 dark:[&_h2]:border-zinc-800 dark:[&_hr]:border-zinc-800 dark:[&_pre]:border-zinc-700 dark:[&_td]:border-zinc-800 dark:[&_th]:border-zinc-800 dark:[&_th]:bg-zinc-900"
          dangerouslySetInnerHTML={{ __html: safeHtml }}
        />
      );
    }

    return (
      <div className="prose max-w-none">
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          components={{
            ...READER_MARKDOWN_COMPONENTS,
            img: ({ src, alt }) => {
              const imgSrc = typeof src === "string" ? src : "";
              if (!imgSrc) return null;
              return (
                <button
                  type="button"
                  onClick={() => setInlineLightboxSrc(imgSrc)}
                  className="my-4 block w-full overflow-hidden rounded-xl border border-zinc-200 bg-zinc-50 text-left transition-opacity hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] dark:border-zinc-800 dark:bg-zinc-900"
                >
                  <img
                    src={imgSrc}
                    alt={alt || post.title}
                    width={800}
                    height={450}
                    loading="lazy"
                    decoding="async"
                    className="h-auto max-h-96 w-full object-contain"
                  />
                </button>
              );
            },
          }}
        >
          {fullBody}
        </ReactMarkdown>
      </div>
    );
  };

  return (
    <div className="mx-auto max-w-2xl overflow-x-hidden px-3 py-6 sm:px-4 sm:py-8">
      {/* Breadcrumb */}
      <nav
        aria-label="ব্রেডক্রাম্ব"
        className="flex flex-wrap items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400"
      >
        <Link href="/" className="hover:text-zinc-900 dark:hover:text-zinc-100">
          হোম
        </Link>
        <ChevronRight className="size-3.5" aria-hidden="true" />
        <Link
          href="/community"
          className="hover:text-zinc-900 dark:hover:text-zinc-100"
        >
          ব্লগ ও কমিউনিটি
        </Link>
        <ChevronRight className="size-3.5" aria-hidden="true" />
        <span className="truncate font-medium text-zinc-800 dark:text-zinc-200">
          {post.title}
        </span>
      </nav>

      {/* ═══ Main layout: Article + Author/Meta Section ═══ */}
      <div className="mt-6 flex flex-col gap-6">
        {/* ── Main Article Area ── */}
        <div className="min-w-0 flex-1 space-y-6">
          {/* Article card */}
          <article className="space-y-6">
            {/* Badges row */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                {isQuestion ? (
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${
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
                  <span className="inline-flex items-center gap-1 rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs font-semibold text-[var(--accent-ink)]">
                    <BookOpen className="size-3.5" aria-hidden="true" />
                    আর্টিকেল
                  </span>
                )}

                {categoryLabel && (
                  <span className="rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1 text-xs font-medium text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                    {categoryLabel}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-3 text-xs text-zinc-500 dark:text-zinc-400">
                {!isQuestion && (
                  <span className="inline-flex items-center gap-1">
                    <Clock className="size-3.5" aria-hidden="true" />
                    {readingTime} মিনিট পাঠ
                  </span>
                )}
                <span className="inline-flex items-center gap-1 tabular-nums">
                  <Eye className="size-3.5" aria-hidden="true" />
                  {liveViewsCount} বার দেখা
                </span>
              </div>
            </div>

            {/* Title */}
            <h1 className="text-2xl font-bold leading-snug text-zinc-900 sm:text-3xl dark:text-zinc-50">
              {post.title}
            </h1>

            {/* Mobile-only: Author & Meta (hidden on lg where sidebar shows it) */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-200 pb-4 lg:hidden dark:border-zinc-800">
              <div className="flex items-center gap-3">
                <AuthorAvatar
                  name={author.name}
                  avatarUrl={author.avatar_url}
                  sizeClass="size-10"
                  textClass="text-sm font-bold"
                />
                <div>
                  <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                    {author.slug ? (
                      <Link
                        href={`/users/${encodeURIComponent(author.slug)}`}
                        className="hover:underline"
                      >
                        {author.name}
                      </Link>
                    ) : (
                      author.name
                    )}
                  </p>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    প্রকাশিত: {formatDateBn(publishedDate)}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <VoteControls
                  targetType="post"
                  targetId={post.id}
                  initialVotes={post.votes_count ?? 0}
                  initialUserVote={post.user_vote ?? 0}
                />
                <button
                  type="button"
                  onClick={handleShare}
                  aria-label="শেয়ার করুন"
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-zinc-200 px-3 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                >
                  <Share2 className="size-4" aria-hidden="true" />
                  শেয়ার
                </button>
                <ReportContentButton
                  targetType="post"
                  targetId={post.id}
                  targetTitle={post.title}
                />
              </div>
            </div>

            {/* Desktop-only: minimal author line */}
            <div className="hidden items-center gap-3 border-b border-zinc-200 pb-4 lg:flex dark:border-zinc-800">
              <div className="flex items-center gap-2.5">
                <AuthorAvatar
                  name={author.name}
                  avatarUrl={author.avatar_url}
                  sizeClass="size-8"
                  textClass="text-xs font-bold"
                />
                <div>
                  <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                    {author.slug ? (
                      <Link
                        href={`/users/${encodeURIComponent(author.slug)}`}
                        className="hover:underline"
                      >
                        {author.name}
                      </Link>
                    ) : (
                      author.name
                    )}
                  </span>
                  <span className="mx-1.5 text-zinc-400">·</span>
                  <span className="text-xs text-zinc-500 dark:text-zinc-400">
                    {formatDateBn(publishedDate)}
                  </span>
                  {post.updated_at && post.updated_at !== publishedDate && (
                    <span className="text-xs text-zinc-500 dark:text-zinc-400">
                      {" "}
                      · হালনাগাদ: {formatDateBn(post.updated_at)}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Post Body */}
            {renderBody()}

            {/* Attached Image Gallery */}
            {images.length > 0 && (
              <MediaGallery
                media={images.map((url, idx) => ({
                  url,
                  caption: `${post.title} - ছবি ${idx + 1}`,
                }))}
              />
            )}

            {/* Attached Files */}
            {attachments.length > 0 && (
              <div className="space-y-2.5 rounded-2xl border border-[var(--surface-border)] bg-zinc-400/5 p-4">
                <h3 className="flex items-center gap-2 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  <Paperclip
                    className="size-4 text-[var(--accent-ink)]"
                    aria-hidden="true"
                  />
                  সংযুক্ত ফাইলসমূহ ({attachments.length})
                </h3>
                <ul className="space-y-2">
                  {attachments.map((file, idx) => (
                    <li
                      key={`${file.url}-${idx}`}
                      className="flex items-center justify-between gap-3 rounded-xl border border-[var(--surface-border)] bg-[var(--surface-card)] px-3.5 py-2.5 text-sm"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <FileText
                          className="size-4 shrink-0 text-[var(--accent-ink)]"
                          aria-hidden="true"
                        />
                        <div className="min-w-0">
                          <p className="truncate font-medium text-zinc-800 dark:text-zinc-200">
                            {file.name}
                          </p>
                          {file.size ? (
                            <p className="text-xs text-zinc-500 tabular-nums dark:text-zinc-400">
                              {file.size < 1024 * 1024
                                ? `${Math.round(file.size / 1024)} KB`
                                : `${(file.size / (1024 * 1024)).toFixed(1)} MB`}
                            </p>
                          ) : null}
                        </div>
                      </div>
                      <a
                        href={`/api/download?url=${encodeURIComponent(file.url)}`}
                        download={file.name}
                        className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-lg border border-[var(--surface-border)] px-3 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-[var(--accent-soft)] hover:text-[var(--accent-ink)] dark:text-zinc-200"
                      >
                        <Download className="size-3.5" aria-hidden="true" />
                        ডাউনলোড
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Inline Markdown Image Lightbox */}
            <Lightbox
              open={Boolean(inlineLightboxSrc)}
              close={() => setInlineLightboxSrc(null)}
              slides={
                inlineLightboxSrc
                  ? [{ src: inlineLightboxSrc, alt: post.title }]
                  : []
              }
              plugins={[Zoom, Counter]}
              zoom={{ scrollToZoom: true, maxZoomPixelRatio: 3 }}
              carousel={{ finite: true }}
              render={{ buttonPrev: () => null, buttonNext: () => null }}
            />

            {/* Mobile-only: Tags */}
            {tags.length > 0 && (
              <div className="flex flex-wrap gap-2 border-t border-zinc-100 pt-4 lg:hidden dark:border-zinc-800">
                {tags.map((t) => (
                  <Link
                    key={t}
                    href={`/community?tag=${encodeURIComponent(t)}`}
                    className="rounded-lg bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-700 transition-colors hover:bg-[var(--accent-soft)] hover:text-[var(--accent-ink)] dark:bg-zinc-800 dark:text-zinc-300"
                  >
                    #{t}
                  </Link>
                ))}
              </div>
            )}

            {/* Mobile-only: Edit/Delete actions */}
            {isPostAuthor && (
              <div className="flex flex-wrap items-center gap-2 border-t border-zinc-100 pt-4 lg:hidden dark:border-zinc-800">
                <Link
                  href={`/community/create?edit=${encodeURIComponent(post.slug)}`}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-zinc-200 px-3 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                >
                  <Edit3 className="size-4" aria-hidden="true" />
                  সম্পাদনা
                </Link>
                <button
                  type="button"
                  onClick={handleDeletePost}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-red-200 px-3 text-xs font-medium text-[var(--status-danger)] hover:bg-[var(--status-danger-soft)] dark:border-red-900/50"
                >
                  <Trash2 className="size-4" aria-hidden="true" />
                  মুছুন
                </button>
              </div>
            )}
          </article>

          {/* ── Answers / Comments Section ── */}
          {isQuestion ? (
            <section aria-labelledby="answers-heading" className="space-y-4">
              <div className="flex items-center justify-between">
                <h2
                  id="answers-heading"
                  className="flex items-center gap-2 text-lg font-bold text-zinc-900 sm:text-xl dark:text-zinc-100"
                >
                  <MessageSquare
                    className="size-5 text-[var(--accent-ink)]"
                    aria-hidden="true"
                  />
                  উত্তর ও সমাধান ({answers.length})
                </h2>
              </div>

              {answers.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-zinc-300 bg-[var(--surface-card)] p-8 text-center text-sm text-zinc-500 dark:border-zinc-700 dark:text-zinc-400">
                  এখনো কোনো উত্তর নেই। প্রথম উত্তরদাতা হোন!
                </div>
              ) : (
                <div className="space-y-4">
                  {answers.map((ans) => (
                    <AnswerItem
                      key={ans.id}
                      answer={ans}
                      post={post}
                      isPostAuthor={isPostAuthor}
                      currentUserId={user?.id}
                      isLoggedIn={isLoggedIn}
                      onRefresh={refreshPost}
                    />
                  ))}
                </div>
              )}

              {/* Add Answer Composer */}
              <div className="rounded-2xl border border-zinc-200 bg-[var(--surface-card)] p-5 sm:p-6 dark:border-zinc-800">
                <h3 className="mb-3 text-base font-semibold text-zinc-900 dark:text-zinc-100">
                  আপনার উত্তর লিখুন
                </h3>

                {!isLoggedIn ? (
                  <div className="flex flex-col items-start justify-between gap-4 rounded-xl border border-zinc-200 bg-zinc-50 p-4 sm:flex-row sm:items-center dark:border-zinc-800 dark:bg-zinc-900">
                    <div className="flex items-center gap-2.5 text-sm text-zinc-600 dark:text-zinc-400">
                      <Lock
                        className="size-4 shrink-0 text-[var(--accent-ink)]"
                        aria-hidden="true"
                      />
                      <span>
                        উত্তর দিতে আপনার তথ্যবক্স অ্যাকাউন্টে লগইন করুন।
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        openLoginModal({
                          reason: "আলোচনায় অংশ নিতে অনুগ্রহ করে লগইন করুন।",
                        })
                      }
                      className="inline-flex min-h-10 shrink-0 items-center rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-sm font-semibold text-[var(--accent-foreground)] hover:bg-[var(--accent-hover)]"
                    >
                      লগইন করুন
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleAnswerSubmit} className="space-y-3">
                    <input
                      type="text"
                      name="website_url"
                      value={answerHoneypot}
                      onChange={(e) => setAnswerHoneypot(e.target.value)}
                      tabIndex={-1}
                      autoComplete="off"
                      aria-hidden="true"
                      className="hidden"
                    />
                    <textarea
                      value={newAnswer}
                      onChange={(e) => setNewAnswer(e.target.value)}
                      rows={4}
                      required
                      placeholder="স্পষ্ট ও সহায়ক উত্তর লিখুন (Markdown সমর্থিত)..."
                      className="w-full rounded-xl border border-zinc-200 bg-zinc-50 p-3.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-[var(--accent-primary)] focus:bg-[var(--surface-card)] focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
                    />
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Link
                        href="/community/guidelines"
                        className="text-xs text-zinc-500 underline hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
                      >
                        কমিউনিটি নীতিমালা পড়ুন
                      </Link>
                      <button
                        type="submit"
                        disabled={submitting || !newAnswer.trim()}
                        className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-5 py-2.5 text-sm font-semibold text-[var(--accent-foreground)] transition-colors hover:bg-[var(--accent-hover)] disabled:opacity-50"
                      >
                        <Send className="size-4" aria-hidden="true" />
                        {submitting ? "জমা হচ্ছে..." : "উত্তর জমা দিন"}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </section>
          ) : post.id ? (
            <CommentSection
              type={COMMENTABLE_TYPES.COMMUNITY_POST}
              id={post.id}
              title="আর্টিকেল মন্তব্য ও আলোচনা"
              eager
              onCountChange={handleCommentCountChange}
            />
          ) : null}
        </div>

        {/* ── Author & Post Meta ── */}
        <aside className="w-full">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* Author Card */}
            <div className="rounded-xl border border-[var(--surface-border)] bg-zinc-400/10 p-4">
              <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                লেখক
              </h3>
              <div className="flex items-center gap-3">
                <AuthorAvatar
                  name={author.name}
                  avatarUrl={author.avatar_url}
                  sizeClass="size-12"
                  textClass="text-base font-bold"
                />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                    {author.slug ? (
                      <Link
                        href={`/users/${encodeURIComponent(author.slug)}`}
                        className="hover:underline"
                      >
                        {author.name}
                      </Link>
                    ) : (
                      author.name
                    )}
                  </p>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    {formatDateBn(publishedDate)}
                  </p>
                  {post.updated_at && post.updated_at !== publishedDate && (
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      হালনাগাদ: {formatDateBn(post.updated_at)}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Vote & Actions */}
            <div className="space-y-3 rounded-xl border border-zinc-200 bg-[var(--surface-card)] p-4 dark:border-zinc-800">
              <VoteControls
                targetType="post"
                targetId={post.id}
                initialVotes={post.votes_count ?? 0}
                initialUserVote={post.user_vote ?? 0}
              />
              <button
                type="button"
                onClick={handleShare}
                className="flex w-full min-h-9 items-center justify-center gap-1.5 rounded-lg border border-zinc-200 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
              >
                <Share2 className="size-3.5" aria-hidden="true" />
                শেয়ার করুন
              </button>

              {isPostAuthor && (
                <div className="flex flex-col gap-2 border-t border-zinc-200 pt-3 dark:border-zinc-800">
                  <Link
                    href={`/community/create?edit=${encodeURIComponent(post.slug)}`}
                    className="flex min-h-9 items-center justify-center gap-1.5 rounded-lg border border-zinc-200 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                  >
                    <Edit3 className="size-3.5" aria-hidden="true" />
                    সম্পাদনা
                  </Link>
                  <button
                    type="button"
                    onClick={handleDeletePost}
                    className="flex min-h-9 items-center justify-center gap-1.5 rounded-lg border border-red-200 text-xs font-medium text-[var(--status-danger)] hover:bg-[var(--status-danger-soft)] dark:border-red-900/50"
                  >
                    <Trash2 className="size-3.5" aria-hidden="true" />
                    মুছুন
                  </button>
                </div>
              )}
            </div>

            {/* Post Stats */}
            <div className="rounded-xl border border-zinc-200 bg-[var(--surface-card)] p-4 dark:border-zinc-800">
              <h3 className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                পরিসংখ্যান
              </h3>
              <div className="space-y-2 text-sm text-zinc-600 dark:text-zinc-400">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5">
                    <Eye className="size-3.5" aria-hidden="true" />
                    দেখা হয়েছে
                  </span>
                  <span className="font-medium tabular-nums text-zinc-800 dark:text-zinc-200">
                    {liveViewsCount}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5">
                    <MessageSquare className="size-3.5" aria-hidden="true" />
                    {isQuestion ? "উত্তর" : "মন্তব্য"}
                  </span>
                  <span className="font-medium tabular-nums text-zinc-800 dark:text-zinc-200">
                    {isQuestion
                      ? answers.length
                      : articleCommentCount !== null
                        ? articleCommentCount
                        : articleCommentError
                          ? (post.comments_count ?? answers.length)
                          : "—"}
                  </span>
                </div>
                {!isQuestion && (
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="size-3.5" aria-hidden="true" />
                      পড়তে সময়
                    </span>
                    <span className="font-medium text-zinc-800 dark:text-zinc-200">
                      {readingTime} মিনিট
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Tags */}
            {tags.length > 0 && (
              <div className="rounded-xl border border-zinc-200 bg-[var(--surface-card)] p-4 dark:border-zinc-800">
                <h3 className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  ট্যাগসমূহ
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {tags.map((t) => (
                    <Link
                      key={t}
                      href={`/community?tag=${encodeURIComponent(t)}`}
                      className="rounded-lg bg-zinc-100 px-2.5 py-1 text-xs font-medium text-zinc-700 transition-colors hover:bg-[var(--accent-soft)] hover:text-[var(--accent-ink)] dark:bg-zinc-800 dark:text-zinc-300"
                    >
                      #{t}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
