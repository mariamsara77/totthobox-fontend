"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  HelpCircle,
  Save,
  ShieldAlert,
  Trash2,
  X,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import {
  COMMUNITY_CATEGORIES,
  CommunityApiError,
  deleteCommunityPost,
  fetchMyCommunityPostById,
  getPostAttachments,
  getPostImagesWithMeta,
  getPostTags,
  stripPostFormatting,
  updateCommunityPost,
  type NormalizedCommunityAttachment,
  type NormalizedCommunityImage,
  type SavePostPayload,
} from "@/lib/community";
import { RichTextEditor } from "@/components/community/RichTextEditor";
import {
  FileAttachmentSection,
  ImageUploadSection,
} from "@/components/community/MediaAttachmentUploader";
import type { CommunityPostStatus, CommunityPostType } from "@/types/community";

interface InitialSnapshot {
  type: CommunityPostType;
  title: string;
  body: string;
  excerpt: string;
  category_slug: string;
  tags: string[];
  status: "draft" | "published";
}

interface MyPostEditClientProps {
  postId: string;
}

export default function MyPostEditClient({ postId }: MyPostEditClientProps) {
  const router = useRouter();
  const { isLoggedIn, isLoading: authLoading } = useAuth();

  const initialRef = useRef<InitialSnapshot | null>(null);

  const [type, setType] = useState<CommunityPostType>("question");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [categorySlug, setCategorySlug] = useState("general");
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");
  const [status, setStatus] = useState<"draft" | "published">("published");

  const [images, setImages] = useState<File[]>([]);
  const [attachments, setAttachments] = useState<File[]>([]);
  const [existingImages, setExistingImages] = useState<NormalizedCommunityImage[]>([]);
  const [existingAttachments, setExistingAttachments] = useState<
    NormalizedCommunityAttachment[]
  >([]);
  const [removedImageIds, setRemovedImageIds] = useState<number[]>([]);
  const [removedAttachmentIds, setRemovedAttachmentIds] = useState<number[]>([]);

  const [loading, setLoading] = useState(true);
  const [accessError, setAccessError] = useState<"not_found" | "forbidden" | null>(
    null,
  );
  const [loadError, setLoadError] = useState<string | null>(null);

  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [submitting, setSubmitting] = useState(false);
  const [resolvedPostId, setResolvedPostId] = useState<number | null>(() => {
    const parsed = Number(postId);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
  });

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!authLoading && !isLoggedIn) {
      router.replace(
        `/login?redirect=${encodeURIComponent(`/settings/community/${postId}/edit`)}`,
      );
    }
  }, [authLoading, isLoggedIn, postId, router]);

  useEffect(() => {
    if (authLoading || !isLoggedIn) return;
    let active = true;

    fetchMyCommunityPostById(postId)
      .then((post) => {
        if (!active) return;
        const resolvedType: CommunityPostType =
          post.type === "article" ? "article" : "question";
        const resolvedCat =
          typeof post.category === "string"
            ? post.category
            : post.category?.slug || post.category_slug || "general";
        const resolvedTags = getPostTags(post).slice(0, 5);
        const resolvedStatus: "draft" | "published" =
          post.status === "draft" ? "draft" : "published";
        const resolvedTitle = post.title || "";
        const resolvedBody = post.body || "";
        const resolvedExcerpt = post.excerpt || "";

        setType(resolvedType);
        setTitle(resolvedTitle);
        setBody(resolvedBody);
        setExcerpt(resolvedExcerpt);
        setCategorySlug(resolvedCat);
        setTags(resolvedTags);
        setStatus(resolvedStatus);
        if (typeof post.id === "number" && post.id > 0) {
          setResolvedPostId(post.id);
        }
        setExistingImages(getPostImagesWithMeta(post));
        setExistingAttachments(getPostAttachments(post));

        initialRef.current = {
          type: resolvedType,
          title: resolvedTitle,
          body: resolvedBody,
          excerpt: resolvedExcerpt,
          category_slug: resolvedCat,
          tags: resolvedTags,
          status: resolvedStatus,
        };
      })
      .catch((err) => {
        if (!active) return;
        if (err instanceof CommunityApiError) {
          if (err.status === 404) {
            setAccessError("not_found");
            return;
          }
          if (err.status === 403) {
            setAccessError("forbidden");
            return;
          }
        }
        setLoadError(
          err instanceof Error
            ? err.message
            : "পোস্টের তথ্য লোড করা যায়নি।",
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [authLoading, isLoggedIn, postId]);

  const addTag = (raw: string) => {
    const clean = raw.trim().replace(/^#/, "").toLowerCase();
    if (!clean) return;
    if (clean.length > 40) {
      setFieldErrors((prev) => ({
        ...prev,
        tags: ["প্রতিটি ট্যাগ সর্বোচ্চ ৪০ অক্ষরের হতে পারবে।"],
      }));
      return;
    }
    if (tags.length >= 5) {
      toast.error("সর্বোচ্চ ৫টি ট্যাগ যোগ করা যাবে।");
      return;
    }
    if (!tags.includes(clean)) {
      setTags((prev) => [...prev, clean]);
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next.tags;
        return next;
      });
    }
    setTagInput("");
  };

  const handleTagKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addTag(tagInput);
    } else if (e.key === "Backspace" && !tagInput && tags.length > 0) {
      setTags((prev) => prev.slice(0, -1));
    }
  };

  const validateClient = (): boolean => {
    const errors: Record<string, string[]> = {};
    const trimmedTitle = title.trim();
    const plainBody = stripPostFormatting(body);
    const trimmedExcerpt = excerpt.trim();

    if (trimmedTitle.length < 8) {
      errors.title = ["শিরোনাম কমপক্ষে ৮ অক্ষরের হতে হবে।"];
    } else if (trimmedTitle.length > 255) {
      errors.title = ["শিরোনাম সর্বোচ্চ ২৫৫ অক্ষরের হতে পারবে।"];
    }

    if (plainBody.length < 20) {
      errors.body = ["বিস্তারিত বিবরণ কমপক্ষে ২০ অক্ষরের হতে হবে।"];
    }

    if (trimmedExcerpt.length > 500) {
      errors.excerpt = ["সংক্ষিপ্ত বিবরণ সর্বোচ্চ ৫০০ অক্ষরের হতে পারবে।"];
    }

    if (tags.length > 5) {
      errors.tags = ["সর্বোচ্চ ৫টি ট্যাগ যোগ করা যাবে।"];
    } else if (tags.some((t) => t.length > 40)) {
      errors.tags = ["প্রতিটি ট্যাগ সর্বোচ্চ ৪০ অক্ষরের হতে পারবে।"];
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateClient()) {
      toast.error("অনুগ্রহ করে ফর্মের ত্রুটিগুলো সংশোধন করুন।");
      return;
    }

    const initial = initialRef.current;
    const changedPayload: Partial<SavePostPayload> = {};

    const nextTitle = title.trim();
    const nextBody = body.trim();
    const nextExcerpt = excerpt.trim();

    if (!initial || type !== initial.type) {
      changedPayload.type = type;
    }
    if (!initial || nextTitle !== initial.title) {
      changedPayload.title = nextTitle;
    }
    if (!initial || nextBody !== initial.body) {
      changedPayload.body = nextBody;
    }
    if (!initial || nextExcerpt !== initial.excerpt) {
      changedPayload.excerpt = nextExcerpt;
    }
    if (!initial || categorySlug !== initial.category_slug) {
      changedPayload.category_slug = categorySlug;
    }
    if (
      !initial ||
      JSON.stringify(tags) !== JSON.stringify(initial.tags)
    ) {
      changedPayload.tags = tags;
    }
    if (!initial || status !== initial.status) {
      changedPayload.status = status as CommunityPostStatus;
    }
    if (images.length > 0) {
      changedPayload.images = images;
    }
    if (attachments.length > 0) {
      changedPayload.attachments = attachments;
    }
    if (removedImageIds.length > 0) {
      changedPayload.remove_image_ids = removedImageIds;
    }
    if (removedAttachmentIds.length > 0) {
      changedPayload.remove_attachment_ids = removedAttachmentIds;
    }

    if (Object.keys(changedPayload).length === 0) {
      toast.success("কোনো পরিবর্তন করা হয়নি।");
      router.push("/settings/community");
      return;
    }

    setSubmitting(true);
    setFieldErrors({});
    try {
      await updateCommunityPost(postId, changedPayload);
      toast.success("পোস্ট সফলভাবে আপডেট হয়েছে!");
      router.push("/settings/community");
    } catch (err) {
      if (err instanceof CommunityApiError && err.status === 422 && err.errors) {
        setFieldErrors(err.errors);
        toast.error(err.message || "তথ্যে ত্রুটি রয়েছে, অনুগ্রহ করে যাচাই করুন।");
      } else {
        toast.error(
          err instanceof Error ? err.message : "পোস্ট আপডেট করা যায়নি।",
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (deleting) return;
    setDeleting(true);
    try {
      await deleteCommunityPost(postId);
      toast.success("পোস্টটি সফলভাবে মুছে ফেলা হয়েছে।");
      router.push("/settings/community");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "পোস্টটি মুছে ফেলা যায়নি।",
      );
      setDeleting(false);
      setDeleteDialogOpen(false);
    }
  };

  if (authLoading || !isLoggedIn || loading) {
    return (
      <div className="mx-auto max-w-3xl space-y-5 px-3 py-6 sm:px-4 sm:py-8">
        <div className="h-6 w-40 animate-pulse rounded-lg bg-zinc-400/15" />
        <div className="h-9 w-2/3 animate-pulse rounded-lg bg-zinc-400/15" />
        <div className="h-12 animate-pulse rounded-xl bg-zinc-400/15" />
        <div className="h-72 animate-pulse rounded-xl bg-zinc-400/15" />
      </div>
    );
  }

  if (accessError) {
    return (
      <div className="mx-auto max-w-xl px-3 py-12 text-center sm:px-4">
        <div className="flex flex-col items-center gap-4 rounded-2xl border border-[var(--surface-border)] bg-[var(--surface-card)] p-8">
          <div className="flex size-12 items-center justify-center rounded-full bg-red-500/15 text-red-600 dark:text-red-400">
            <ShieldAlert className="size-6" aria-hidden="true" />
          </div>
          <div className="space-y-1.5">
            <h1 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">
              {accessError === "forbidden"
                ? "সম্পাদনার অনুমতি নেই"
                : "পোস্টটি পাওয়া যায়নি"}
            </h1>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              {accessError === "forbidden"
                ? "এই পোস্টটি সম্পাদনা করার অনুমতি আপনার নেই।"
                : "অনুরোধকৃত পোস্টটি মুছে ফেলা হয়েছে অথবা অস্তিত্ব নেই।"}
            </p>
          </div>
          <Link
            href="/settings/community"
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-5 text-sm font-semibold text-[var(--accent-foreground)] hover:bg-[var(--accent-hover)]"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            আমার পোস্টসমূহে ফিরে যান
          </Link>
        </div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="mx-auto max-w-xl px-3 py-12 text-center sm:px-4">
        <div className="flex flex-col items-center gap-4 rounded-2xl border border-[var(--surface-border)] bg-[var(--surface-card)] p-8">
          <AlertTriangle className="size-8 text-amber-500" aria-hidden="true" />
          <p className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
            {loadError}
          </p>
          <Link
            href="/settings/community"
            className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-[var(--surface-border)] px-4 text-sm font-medium text-zinc-700 hover:bg-zinc-400/10 dark:text-zinc-300"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            ফিরে যান
          </Link>
        </div>
      </div>
    );
  }

  const renderFieldError = (field: string) => {
    const direct = fieldErrors[field];
    const nestedKey = Object.keys(fieldErrors).find((k) =>
      k.startsWith(`${field}.`),
    );
    const msgs = direct ?? (nestedKey ? fieldErrors[nestedKey] : undefined);
    if (!msgs || msgs.length === 0) return null;
    return (
      <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400">
        {msgs[0]}
      </p>
    );
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6 overflow-x-hidden px-3 py-5 sm:px-4 sm:py-8">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/settings/community"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-600 transition-colors hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          আমার পোস্টসমূহে ফিরে যান
        </Link>

        <button
          type="button"
          onClick={() => setDeleteDialogOpen(true)}
          className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-red-200 px-3.5 text-xs font-semibold text-red-600 transition-colors hover:bg-red-500/10 dark:border-red-900/50 dark:text-red-400"
        >
          <Trash2 className="size-4" aria-hidden="true" />
          পোস্ট মুছুন
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-1">
          <h1 className="text-xl font-bold text-zinc-900 sm:text-2xl dark:text-zinc-50">
            পোস্ট সম্পাদনা করুন
          </h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            {type === "question"
              ? "আপনার প্রশ্ন, ছবি বা সংযুক্তিগুলো হালনাগাদ করুন।"
              : "আপনার আর্টিকেল, ছবি বা সংযুক্তিগুলো হালনাগাদ করুন।"}
          </p>
        </div>

        {/* Mode Switcher */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => setType("question")}
            className={`flex items-center gap-3 rounded-xl border p-3.5 text-left transition-colors ${
              type === "question"
                ? "border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-ink)]"
                : "border-[var(--surface-border)] bg-zinc-400/10 text-zinc-700 hover:bg-zinc-400/15 dark:text-zinc-300"
            }`}
          >
            <HelpCircle className="size-5 shrink-0" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold">প্রশ্ন করুন</p>
              <p className="text-xs opacity-80">সমাধান ও পরামর্শ চান</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setType("article")}
            className={`flex items-center gap-3 rounded-xl border p-3.5 text-left transition-colors ${
              type === "article"
                ? "border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-ink)]"
                : "border-[var(--surface-border)] bg-zinc-400/10 text-zinc-700 hover:bg-zinc-400/15 dark:text-zinc-300"
            }`}
          >
            <BookOpen className="size-5 shrink-0" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold">আর্টিকেল / ব্লগ লিখুন</p>
              <p className="text-xs opacity-80">গাইড বা অভিজ্ঞতা শেয়ার করুন</p>
            </div>
          </button>
        </div>

        {/* Title */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="edit-title"
              className="block text-sm font-semibold text-zinc-800 dark:text-zinc-200"
            >
              শিরোনাম *
            </label>
            <span className="text-xs text-zinc-500 tabular-nums dark:text-zinc-400">
              {title.trim().length}/255
            </span>
          </div>
          <input
            id="edit-title"
            type="text"
            required
            minLength={8}
            maxLength={255}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="min-h-12 w-full rounded-xl border border-[var(--surface-border)] bg-zinc-400/10 px-4 py-2.5 text-base font-medium text-zinc-900 focus:border-[var(--accent-primary)] focus:bg-transparent focus:outline-none sm:text-lg dark:text-zinc-100"
          />
          {renderFieldError("title")}
        </div>

        {/* Category & Status */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label
              htmlFor="edit-category"
              className="block text-sm font-semibold text-zinc-800 dark:text-zinc-200"
            >
              ক্যাটাগরি
            </label>
            <select
              id="edit-category"
              value={categorySlug}
              onChange={(e) => setCategorySlug(e.target.value)}
              className="min-h-11 w-full rounded-xl border border-[var(--surface-border)] bg-zinc-400/10 px-3.5 text-sm text-zinc-900 focus:border-[var(--accent-primary)] focus:outline-none dark:bg-zinc-900 dark:text-zinc-100"
            >
              {COMMUNITY_CATEGORIES.map((cat) => (
                <option key={cat.slug} value={cat.slug}>
                  {cat.name}
                </option>
              ))}
            </select>
            {renderFieldError("category_slug")}
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="edit-status"
              className="block text-sm font-semibold text-zinc-800 dark:text-zinc-200"
            >
              প্রকাশের অবস্থা (Status)
            </label>
            <select
              id="edit-status"
              value={status}
              onChange={(e) =>
                setStatus(e.target.value as "draft" | "published")
              }
              className="min-h-11 w-full rounded-xl border border-[var(--surface-border)] bg-zinc-400/10 px-3.5 text-sm text-zinc-900 focus:border-[var(--accent-primary)] focus:outline-none dark:bg-zinc-900 dark:text-zinc-100"
            >
              <option value="published">সরাসরি প্রকাশ (Published)</option>
              <option value="draft">খসড়া (Draft)</option>
            </select>
            {renderFieldError("status")}
          </div>
        </div>

        {/* Excerpt */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="edit-excerpt"
              className="block text-sm font-semibold text-zinc-800 dark:text-zinc-200"
            >
              সংক্ষিপ্ত সারসংক্ষেপ (Excerpt, ঐচ্ছিক)
            </label>
            <span className="text-xs text-zinc-500 tabular-nums dark:text-zinc-400">
              {excerpt.length}/500
            </span>
          </div>
          <textarea
            id="edit-excerpt"
            rows={2}
            maxLength={500}
            value={excerpt}
            onChange={(e) => setExcerpt(e.target.value)}
            placeholder="পাঠকের জন্য ১-২ লাইনে মূল বিষয়বস্তু লিখুন..."
            className="w-full rounded-xl border border-[var(--surface-border)] bg-zinc-400/10 px-4 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-500 focus:border-[var(--accent-primary)] focus:bg-transparent focus:outline-none dark:text-zinc-100 dark:placeholder:text-zinc-400"
          />
          {renderFieldError("excerpt")}
        </div>

        {/* WYSIWYG Body Editor */}
        <div className="space-y-1.5">
          <label
            htmlFor="edit-body"
            className="block text-sm font-semibold text-zinc-800 dark:text-zinc-200"
          >
            বিস্তারিত বিবরণ *
          </label>
          <RichTextEditor
            id="edit-body"
            value={body}
            onChange={setBody}
            previewTitle={title}
            ownerType="community_post"
            ownerId={resolvedPostId}
            postTitle={title}
            minHeightClass={type === "article" ? "min-h-80" : "min-h-60"}
          />
          {renderFieldError("body")}
        </div>

        {/* Tags */}
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="edit-tags"
              className="block text-sm font-semibold text-zinc-800 dark:text-zinc-200"
            >
              ট্যাগ (সর্বোচ্চ ৫টি, Enter বা কমা চেপে যোগ করুন)
            </label>
            <span className="text-xs text-zinc-500 tabular-nums dark:text-zinc-400">
              {tags.length}/5
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[var(--surface-border)] bg-zinc-400/10 p-2.5 focus-within:border-[var(--accent-primary)]">
            {tags.map((t) => (
              <span
                key={t}
                className="inline-flex items-center gap-1 rounded-lg bg-[var(--accent-soft)] px-2.5 py-1 text-xs font-medium text-[var(--accent-ink)]"
              >
                #{t}
                <button
                  type="button"
                  onClick={() =>
                    setTags((prev) => prev.filter((item) => item !== t))
                  }
                  aria-label={`${t} ট্যাগ সরান`}
                  className="rounded-full p-0.5 hover:bg-black/10 dark:hover:bg-white/10"
                >
                  <X className="size-3" />
                </button>
              </span>
            ))}
            {tags.length < 5 && (
              <input
                id="edit-tags"
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={handleTagKeyDown}
                onBlur={() => addTag(tagInput)}
                placeholder="ট্যাগ লিখুন (যেমন: bangladesh, tips)..."
                className="min-w-36 flex-1 bg-transparent px-1.5 py-1 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none dark:text-zinc-100"
              />
            )}
          </div>
          {renderFieldError("tags")}
        </div>

        {/* Advanced Multi-Image Upload */}
        <div className="space-y-1.5">
          <ImageUploadSection
            images={images}
            onChange={setImages}
            existingImages={existingImages}
            onRemoveExistingImage={(idx, item) => {
              setExistingImages((prev) => prev.filter((_, i) => i !== idx));
              if (typeof item.id === "number") {
                const mediaId = item.id;
                setRemovedImageIds((prev) =>
                  prev.includes(mediaId) ? prev : [...prev, mediaId],
                );
              }
            }}
          />
          {renderFieldError("images")}
        </div>

        {/* Optional File Attachments */}
        <div className="space-y-1.5">
          <FileAttachmentSection
            attachments={attachments}
            onChange={setAttachments}
            existingAttachments={existingAttachments}
            onRemoveExistingAttachment={(idx, item) => {
              setExistingAttachments((prev) => prev.filter((_, i) => i !== idx));
              if (typeof item.id === "number") {
                const mediaId = item.id;
                setRemovedAttachmentIds((prev) =>
                  prev.includes(mediaId) ? prev : [...prev, mediaId],
                );
              }
            }}
          />
          {renderFieldError("attachments")}
        </div>

        {/* Submit Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--surface-border)] pt-5">
          <Link
            href="/settings/community"
            className="inline-flex min-h-11 items-center rounded-xl border border-[var(--surface-border)] px-4 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-400/10 dark:text-zinc-300"
          >
            বাতিল
          </Link>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-6 py-2.5 text-sm font-semibold text-[var(--accent-foreground)] transition-colors hover:bg-[var(--accent-hover)] disabled:opacity-60"
          >
            <Save className="size-4" aria-hidden="true" />
            {submitting ? "সংরক্ষণ হচ্ছে..." : "পরিবর্তন সংরক্ষণ করুন"}
          </button>
        </div>
      </form>

      {/* Delete Confirmation Dialog */}
      {deleteDialogOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-md space-y-4 rounded-2xl border border-[var(--surface-border)] bg-[var(--surface-card)] p-6 shadow-xl">
            <div className="flex items-start gap-3">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-red-500/15 text-red-600 dark:text-red-400">
                <AlertTriangle className="size-5" aria-hidden="true" />
              </div>
              <div className="space-y-1">
                <h2
                  id="delete-dialog-title"
                  className="text-base font-bold text-zinc-900 dark:text-zinc-100"
                >
                  পোস্টটি মুছে ফেলবেন?
                </h2>
                <p className="text-sm text-zinc-600 dark:text-zinc-400">
                  এই কাজটি আর পূর্বাবস্থায় ফেরানো যাবে না। পোস্টটি স্থায়ীভাবে মুছে যাবে।
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeleteDialogOpen(false)}
                className="inline-flex min-h-10 items-center rounded-xl border border-[var(--surface-border)] px-4 text-sm font-medium text-zinc-700 hover:bg-zinc-400/10 dark:text-zinc-300"
              >
                বাতিল
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleDelete}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-red-600 px-4 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
              >
                <Trash2 className="size-4" aria-hidden="true" />
                {deleting ? "মুছে ফেলা হচ্ছে..." : "হ্যাঁ, মুছে ফেলুন"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
