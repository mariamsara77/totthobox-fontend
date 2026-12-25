"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import {
  ArrowLeft,
  BookOpen,
  FileText,
  HelpCircle,
  Lock,
  RotateCcw,
  Send,
  X,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useAuthModal } from "@/context/AuthModalContext";
import {
  COMMUNITY_CATEGORIES,
  createCommunityPost,
  fetchCommunityPostBySlug,
  getPostAttachments,
  getPostImagesWithMeta,
  getPostTags,
  stripPostFormatting,
  updateCommunityPost,
  type NormalizedCommunityAttachment,
  type NormalizedCommunityImage,
} from "@/lib/community";
import { RichTextEditor } from "@/components/community/RichTextEditor";
import {
  FileAttachmentSection,
  ImageUploadSection,
} from "@/components/community/MediaAttachmentUploader";
import { checkClientAntiSpam, recordClientSubmit } from "@/lib/anti-spam";
import type { CommunityPostStatus, CommunityPostType } from "@/types/community";

const DRAFT_STORAGE_KEY = "totthobox_community_composer_draft_v1";

interface LocalDraft {
  type: CommunityPostType;
  title: string;
  body: string;
  excerpt: string;
  categorySlug: string;
  tags: string[];
}

function readLocalDraft(editSlug: string | null): LocalDraft | null {
  if (editSlug || typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<LocalDraft>;
    if (!parsed.title && !parsed.body) return null;
    return {
      type: parsed.type === "article" ? "article" : "question",
      title: typeof parsed.title === "string" ? parsed.title : "",
      body: typeof parsed.body === "string" ? parsed.body : "",
      excerpt: typeof parsed.excerpt === "string" ? parsed.excerpt : "",
      categorySlug:
        typeof parsed.categorySlug === "string"
          ? parsed.categorySlug
          : "general",
      tags: Array.isArray(parsed.tags) ? parsed.tags.slice(0, 5) : [],
    };
  } catch {
    return null;
  }
}

export default function PostComposerClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { isLoggedIn, isLoading: authLoading } = useAuth();
  const { openLoginModal } = useAuthModal();

  const editSlug = searchParams.get("edit");
  const initialType: CommunityPostType =
    searchParams.get("type") === "article" ? "article" : "question";

  const [initialDraft] = useState<LocalDraft | null>(() =>
    readLocalDraft(editSlug),
  );

  const [type, setType] = useState<CommunityPostType>(
    initialDraft?.type ?? initialType,
  );
  const [title, setTitle] = useState(initialDraft?.title ?? "");
  const [body, setBody] = useState(initialDraft?.body ?? "");
  const [excerpt, setExcerpt] = useState(initialDraft?.excerpt ?? "");
  const [categorySlug, setCategorySlug] = useState(
    initialDraft?.categorySlug ?? "general",
  );
  const [tags, setTags] = useState<string[]>(initialDraft?.tags ?? []);
  const [tagInput, setTagInput] = useState("");
  const [status, setStatus] = useState<CommunityPostStatus>("published");

  const [images, setImages] = useState<File[]>([]);
  const [attachments, setAttachments] = useState<File[]>([]);
  const [existingImages, setExistingImages] = useState<NormalizedCommunityImage[]>([]);
  const [existingAttachments, setExistingAttachments] = useState<
    NormalizedCommunityAttachment[]
  >([]);
  const [removedImageIds, setRemovedImageIds] = useState<number[]>([]);
  const [removedAttachmentIds, setRemovedAttachmentIds] = useState<number[]>([]);

  const [editId, setEditId] = useState<number | null>(null);
  const [loadingEdit, setLoadingEdit] = useState(Boolean(editSlug));
  const [submitting, setSubmitting] = useState(false);
  const [honeypot, setHoneypot] = useState("");
  const [draftRestored, setDraftRestored] = useState(Boolean(initialDraft));

  // Auto-save local draft for new posts
  useEffect(() => {
    if (editSlug || typeof window === "undefined") return;
    if (!title.trim() && !stripPostFormatting(body) && !excerpt.trim()) return;

    const timer = window.setTimeout(() => {
      try {
        const draft: LocalDraft = {
          type,
          title,
          body,
          excerpt,
          categorySlug,
          tags,
        };
        localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
      } catch {
        // Ignore storage quota errors
      }
    }, 600);

    return () => window.clearTimeout(timer);
  }, [editSlug, type, title, body, excerpt, categorySlug, tags]);

  // Load existing post when editing
  useEffect(() => {
    if (!editSlug) return;
    let active = true;
    fetchCommunityPostBySlug(editSlug)
      .then((post) => {
        if (!active) return;
        setEditId(post.id);
        setType(post.type);
        setTitle(post.title);
        setBody(post.body);
        setExcerpt(post.excerpt || "");
        const cat =
          typeof post.category === "string"
            ? post.category
            : post.category?.slug || post.category_slug || "general";
        setCategorySlug(cat);
        setTags(getPostTags(post).slice(0, 5));
        setStatus(post.status || "published");
        setExistingImages(getPostImagesWithMeta(post));
        setExistingAttachments(getPostAttachments(post));
      })
      .catch(() => {
        toast.error("পোস্টের তথ্য লোড করা যায়নি।");
      })
      .finally(() => {
        if (active) setLoadingEdit(false);
      });
    return () => {
      active = false;
    };
  }, [editSlug]);

  const clearLocalDraft = () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem(DRAFT_STORAGE_KEY);
    }
    setTitle("");
    setBody("");
    setExcerpt("");
    setTags([]);
    setImages([]);
    setAttachments([]);
    setDraftRestored(false);
    toast.success("খসড়া পরিষ্কার করা হয়েছে।");
  };

  const addTag = (raw: string) => {
    const clean = raw.trim().replace(/^#/, "").toLowerCase();
    if (!clean) return;
    if (tags.length >= 5) {
      toast.error("সর্বোচ্চ ৫টি ট্যাগ যোগ করা যাবে।");
      return;
    }
    if (!tags.includes(clean)) {
      setTags((prev) => [...prev, clean]);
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

  const ensureDraftRecordId = async (): Promise<number | null> => {
    if (editId && editId > 0) {
      return editId;
    }
    if (!isLoggedIn) {
      openLoginModal({ reason: "ছবি আপলোড করতে অনুগ্রহ করে লগইন করুন।" });
      return null;
    }
    if (!title.trim()) {
      toast.error("ছবি আপলোড করার আগে অনুগ্রহ করে পোস্টের শিরোনাম লিখুন।");
      return null;
    }

    try {
      const saved = await createCommunityPost({
        type,
        title: title.trim(),
        body: stripPostFormatting(body) ? body.trim() : "<p>খসড়া</p>",
        excerpt: excerpt.trim() || undefined,
        category_slug: categorySlug,
        tags,
        status: "draft",
      });
      if (saved?.id) {
        setEditId(saved.id);
        if (typeof window !== "undefined") {
          localStorage.removeItem(DRAFT_STORAGE_KEY);
          if (saved.slug) {
            window.history.replaceState(
              null,
              "",
              `/community/create?edit=${encodeURIComponent(saved.slug)}`,
            );
          }
        }
        toast.success("পোস্টটি খসড়া হিসেবে সংরক্ষিত হয়েছে, এখন ছবি যোগ হচ্ছে...");
        return saved.id;
      }
      toast.error("পোস্টের রেকর্ড আইডি পাওয়া যায়নি।");
      return null;
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "ছবি আপলোডের জন্য খসড়া তৈরি করা যায়নি।",
      );
      return null;
    }
  };

  const savePost = async (targetStatus: CommunityPostStatus) => {
    if (!isLoggedIn) {
      openLoginModal({ reason: "পোস্ট প্রকাশ করতে অনুগ্রহ করে লগইন করুন।" });
      return;
    }

    const plainBody = stripPostFormatting(body);
    if (!title.trim() || !plainBody) {
      toast.error("শিরোনাম এবং মূল বিবরণ অবশ্যই লিখতে হবে।");
      return;
    }

    if (targetStatus === "published") {
      const spamError = checkClientAntiSpam({
        honeypotValue: honeypot,
        actionKey: "community_post",
        cooldownMs: 20_000,
        text: plainBody,
        minLength: 20,
        maxExternalLinks: 12,
      });
      if (spamError) {
        toast.error(spamError);
        return;
      }
      recordClientSubmit("community_post");
    }

    setSubmitting(true);
    try {
      const payload = {
        type,
        title: title.trim(),
        body: body.trim(),
        excerpt: excerpt.trim() || undefined,
        category_slug: categorySlug,
        tags,
        status: targetStatus,
        images: images.length > 0 ? images : undefined,
        attachments: attachments.length > 0 ? attachments : undefined,
        remove_image_ids:
          editId && removedImageIds.length > 0 ? removedImageIds : undefined,
        remove_attachment_ids:
          editId && removedAttachmentIds.length > 0
            ? removedAttachmentIds
            : undefined,
      };

      const saved = editId
        ? await updateCommunityPost(editId, payload)
        : await createCommunityPost(payload);

      if (!editId && typeof window !== "undefined") {
        localStorage.removeItem(DRAFT_STORAGE_KEY);
      }

      toast.success(
        editId
          ? "পোস্ট সফলভাবে আপডেট হয়েছে!"
          : targetStatus === "draft"
            ? "খসড়া হিসেবে সংরক্ষিত হয়েছে।"
            : "পোস্ট সফলভাবে প্রকাশিত হয়েছে!",
      );
      router.push(
        saved?.slug
          ? `/community/${encodeURIComponent(saved.slug)}`
          : "/community",
      );
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "পোস্ট সংরক্ষণ করা যায়নি।",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await savePost(status);
  };

  if (loadingEdit) {
    return (
      <div className="mx-auto max-w-4xl space-y-5 overflow-x-hidden px-3 py-6 sm:px-4 sm:py-8">
        <div className="h-6 w-40 animate-pulse rounded-lg bg-zinc-400/15" />
        <div className="h-9 w-2/3 animate-pulse rounded-lg bg-zinc-400/15" />
        <div className="h-12 animate-pulse rounded-xl bg-zinc-400/15" />
        <div className="h-72 animate-pulse rounded-xl bg-zinc-400/15" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 overflow-x-hidden px-3 py-5 sm:px-4 sm:py-8">
      {/* Top navigation bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/community"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-600 transition-colors hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          কমিউনিটিতে ফিরে যান
        </Link>

        {draftRestored && !editId && (
          <div className="inline-flex items-center gap-2 rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs font-medium text-[var(--accent-ink)]">
            <span>পূর্বের খসড়া পুনরুদ্ধার হয়েছে</span>
            <button
              type="button"
              onClick={clearLocalDraft}
              className="inline-flex items-center gap-1 underline hover:opacity-80"
            >
              <RotateCcw className="size-3" aria-hidden="true" />
              মুছুন
            </button>
          </div>
        )}
      </div>

      {!authLoading && !isLoggedIn ? (
        <div className="flex flex-col items-center gap-4 py-12 text-center">
          <div className="flex size-12 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[var(--accent-ink)]">
            <Lock className="size-6" aria-hidden="true" />
          </div>
          <div className="max-w-md space-y-1.5">
            <h1 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">
              পোস্ট লিখতে লগইন করুন
            </h1>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              প্রশ্ন জিজ্ঞাসা করতে বা আর্টিকেল প্রকাশ করতে আপনার তথ্যবক্স
              অ্যাকাউন্টে সাইন ইন করতে হবে।
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              openLoginModal({
                reason: "নতুন প্রশ্ন বা আর্টিকেল লিখতে লগইন করুন।",
              })
            }
            className="inline-flex min-h-11 items-center rounded-xl bg-[var(--accent-primary)] px-6 py-2.5 text-sm font-semibold text-[var(--accent-foreground)] transition-colors hover:bg-[var(--accent-hover)]"
          >
            লগইন / অ্যাকাউন্ট খুলুন
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Header */}
          <div className="space-y-1">
            <h1 className="text-xl font-bold text-zinc-900 sm:text-2xl dark:text-zinc-50">
              {editId ? "পোস্ট সম্পাদনা করুন" : "নতুন পোস্ট তৈরি করুন"}
            </h1>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              {type === "question"
                ? "আপনার সমস্যা বা প্রশ্নটি স্পষ্টভাবে লিখুন যাতে অন্যরা দ্রুত সঠিক উত্তর দিতে পারেন।"
                : "পাঠকদের জন্য তথ্যবহুল ও গোছানো একটি ব্লগ বা আর্টিকেল লিখুন।"}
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
                <p className="text-xs opacity-80">
                  গাইড বা অভিজ্ঞতা শেয়ার করুন
                </p>
              </div>
            </button>
          </div>

          {/* Title */}
          <div className="space-y-1.5">
            <label
              htmlFor="post-title"
              className="block text-sm font-semibold text-zinc-800 dark:text-zinc-200"
            >
              শিরোনাম *
            </label>
            <input
              id="post-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={
                type === "question"
                  ? "যেমন: জমির শতাংশ থেকে কাঠায় রূপান্তর করার সঠিক সূত্র কী?"
                  : "যেমন: অনলাইনে আয়কর রিটার্ন দাখিলের সম্পূর্ণ গাইড"
              }
              className="min-h-13 w-full rounded-xl border border-[var(--surface-border)] bg-zinc-400/10 px-4 py-3 text-lg font-bold text-zinc-900 placeholder:font-normal placeholder:text-zinc-500 focus:border-[var(--accent-primary)] focus:bg-transparent focus:outline-none sm:text-xl dark:text-zinc-100 dark:placeholder:text-zinc-400"
            />
          </div>

          {/* Category & Status */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label
                htmlFor="post-category"
                className="block text-sm font-semibold text-zinc-800 dark:text-zinc-200"
              >
                ক্যাটাগরি
              </label>
              <select
                id="post-category"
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
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="post-status"
                className="block text-sm font-semibold text-zinc-800 dark:text-zinc-200"
              >
                প্রকাশের অবস্থা (Status)
              </label>
              <select
                id="post-status"
                value={status}
                onChange={(e) =>
                  setStatus(e.target.value as CommunityPostStatus)
                }
                className="min-h-11 w-full rounded-xl border border-[var(--surface-border)] bg-zinc-400/10 px-3.5 text-sm text-zinc-900 focus:border-[var(--accent-primary)] focus:outline-none dark:bg-zinc-900 dark:text-zinc-100"
              >
                <option value="published">সরাসরি প্রকাশ (Published)</option>
                <option value="draft">খসড়া (Draft)</option>
              </select>
            </div>
          </div>

          {/* Excerpt for Article */}
          {type === "article" && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="post-excerpt"
                  className="block text-sm font-semibold text-zinc-800 dark:text-zinc-200"
                >
                  সংক্ষিপ্ত সারসংক্ষেপ (Excerpt)
                </label>
                <span className="text-xs text-zinc-500 tabular-nums dark:text-zinc-400">
                  {excerpt.length}/200
                </span>
              </div>
              <textarea
                id="post-excerpt"
                rows={2}
                maxLength={200}
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                placeholder="পাঠকের জন্য ১-২ লাইনে মূল বিষয়বস্তু লিখুন (ঐচ্ছিক)..."
                className="w-full rounded-xl border border-[var(--surface-border)] bg-zinc-400/10 px-4 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-500 focus:border-[var(--accent-primary)] focus:bg-transparent focus:outline-none dark:text-zinc-100 dark:placeholder:text-zinc-400"
              />
            </div>
          )}

          {/* WYSIWYG Body Editor */}
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="post-body"
                className="block text-sm font-semibold text-zinc-800 dark:text-zinc-200"
              >
                বিস্তারিত বিবরণ *
              </label>
              <span className="text-xs text-zinc-500 dark:text-zinc-400">
                টুলবার থেকে বা ছবি টেনে/পেস্ট করে সরাসরি লেখার মাঝে যোগ করুন
              </span>
            </div>
            <RichTextEditor
              id="post-body"
              value={body}
              onChange={setBody}
              previewTitle={title}
              ownerType="community_post"
              ownerId={editId}
              postTitle={title}
              onEnsureOwnerId={ensureDraftRecordId}
              placeholder={
                type === "question"
                  ? "আপনার প্রশ্ন, সমস্যার প্রেক্ষাপট ও প্রাসঙ্গিক তথ্য এখানে বিস্তারিত লিখুন..."
                  : "আপনার আর্টিকেলের মূল বিষয়বস্তু, শিরোনাম, ছবি, তালিকা বা কোড এখানে লিখুন..."
              }
              minHeightClass={type === "article" ? "min-h-96" : "min-h-64"}
            />
          </div>

          {/* Tags (up to 5) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="post-tags"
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
                  id="post-tags"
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
          </div>

          {/* Advanced Multi-Image Upload */}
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

          {/* Optional File Attachments */}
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

          {/* Submit Actions */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--surface-border)] pt-5">
            <Link
              href="/community"
              className="inline-flex min-h-11 items-center rounded-xl border border-[var(--surface-border)] px-4 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-400/10 dark:text-zinc-300"
            >
              বাতিল
            </Link>

            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <input
                type="text"
                name="website_url"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                className="hidden"
              />
              <Link
                href="/community/guidelines"
                className="text-xs text-zinc-500 underline hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
              >
                কমিউনিটি নীতিমালা দেখুন
              </Link>
              <div className="flex flex-wrap items-center gap-2.5">
                {!editId && status === "published" && (
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => savePost("draft")}
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-[var(--surface-border)] px-4 py-2.5 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-400/10 disabled:opacity-60 dark:text-zinc-300"
                  >
                    <FileText className="size-4" aria-hidden="true" />
                    খসড়া রাখুন
                  </button>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-6 py-2.5 text-sm font-semibold text-[var(--accent-foreground)] transition-colors hover:bg-[var(--accent-hover)] disabled:opacity-60"
                >
                  <Send className="size-4" aria-hidden="true" />
                  {submitting
                    ? "সংরক্ষণ হচ্ছে..."
                    : editId
                      ? "পরিবর্তন সংরক্ষণ করুন"
                      : status === "draft"
                        ? "খসড়া সংরক্ষণ করুন"
                        : "প্রকাশ করুন"}
                </button>
              </div>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}
