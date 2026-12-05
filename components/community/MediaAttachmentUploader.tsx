"use client";

import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import {
  ArrowLeft,
  ArrowRight,
  FileArchive,
  FileSpreadsheet,
  FileText,
  ImagePlus,
  Paperclip,
  Star,
  UploadCloud,
  X,
} from "lucide-react";
import type {
  NormalizedCommunityAttachment,
  NormalizedCommunityImage,
} from "@/lib/community";

const MAX_IMAGES = 8;
const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB
const MAX_ATTACHMENTS = 5;
const MAX_ATTACHMENT_SIZE_BYTES = 10 * 1024 * 1024; // 10MB

const ACCEPTED_ATTACHMENT_EXTENSIONS =
  ".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv,.zip,.rar";

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${Math.round(kb)} KB`;
  return `${(kb / 1024).toFixed(1)} MB`;
}

function getFileIcon(fileName: string) {
  const ext = fileName.split(".").pop()?.toLowerCase() || "";
  if (ext === "xls" || ext === "xlsx" || ext === "csv") {
    return (
      <FileSpreadsheet className="size-4 text-emerald-600 dark:text-emerald-400" />
    );
  }
  if (ext === "zip" || ext === "rar") {
    return (
      <FileArchive className="size-4 text-amber-600 dark:text-amber-400" />
    );
  }
  return <FileText className="size-4 text-[var(--accent-ink)]" />;
}

interface ImageUploadSectionProps {
  images: File[];
  onChange: (files: File[]) => void;
  existingImages?: Array<string | NormalizedCommunityImage>;
  onRemoveExistingImage?: (index: number, item: NormalizedCommunityImage) => void;
}

export function ImageUploadSection({
  images,
  onChange,
  existingImages = [],
  onRemoveExistingImage,
}: ImageUploadSectionProps) {
  const [dragging, setDragging] = useState(false);

  const normalizedExisting = useMemo<NormalizedCommunityImage[]>(
    () =>
      existingImages.map((item) =>
        typeof item === "string" ? { url: item } : item,
      ),
    [existingImages],
  );

  const previews = useMemo(
    () =>
      images.map((file) => ({
        file,
        url: URL.createObjectURL(file),
      })),
    [images],
  );

  useEffect(() => {
    return () => {
      for (const item of previews) {
        URL.revokeObjectURL(item.url);
      }
    };
  }, [previews]);

  const addFiles = (incoming: File[]) => {
    if (!incoming.length) return;
    const valid: File[] = [];

    for (const file of incoming) {
      if (!file.type.startsWith("image/")) {
        toast.error(`"${file.name}" একটি বৈধ ছবি নয়।`);
        continue;
      }
      if (file.size > MAX_IMAGE_SIZE_BYTES) {
        toast.error(`"${file.name}" ৫ মেগাবাইটের বেশি হতে পারবে না।`);
        continue;
      }
      const alreadyAdded = images.some(
        (existing) =>
          existing.name === file.name &&
          existing.size === file.size &&
          existing.lastModified === file.lastModified,
      );
      if (!alreadyAdded) {
        valid.push(file);
      }
    }

    if (!valid.length) return;
    const combined = [...images, ...valid];
    if (combined.length > MAX_IMAGES) {
      toast.error(`সর্বোচ্চ ${MAX_IMAGES}টি ছবি আপলোড করা যাবে।`);
    }
    onChange(combined.slice(0, MAX_IMAGES));
  };

  const handleDrop = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setDragging(false);
    addFiles(Array.from(e.dataTransfer.files || []));
  };

  const moveImage = (from: number, to: number) => {
    if (to < 0 || to >= images.length) return;
    const next = [...images];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    onChange(next);
  };

  const makeCover = (index: number) => {
    if (index === 0) return;
    const next = [...images];
    const [item] = next.splice(index, 1);
    next.unshift(item);
    onChange(next);
  };

  const removeImage = (index: number) => {
    onChange(images.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">
          ছবি সংযুক্ত করুন (ঐচ্ছিক, সর্বোচ্চ {MAX_IMAGES}টি)
        </label>
        <span className="text-xs text-zinc-500 tabular-nums dark:text-zinc-400">
          {images.length}/{MAX_IMAGES}টি নির্বাচিত · প্রতিটি সর্বোচ্চ ৫ MB
        </span>
      </div>

      {normalizedExisting.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
            পূর্বে আপলোড করা ছবি ({normalizedExisting.length}টি):
          </p>
          <div className="flex flex-wrap gap-2.5">
            {normalizedExisting.map((img, idx) => (
              <div
                key={`${img.id ?? img.url}-${idx}`}
                className="relative size-20 overflow-hidden rounded-xl border border-[var(--surface-border)] bg-zinc-400/10"
              >
                <img
                  src={img.url}
                  alt={img.alt || `সংযুক্ত ছবি ${idx + 1}`}
                  className="size-full object-cover"
                />
                {onRemoveExistingImage && (
                  <button
                    type="button"
                    onClick={() => onRemoveExistingImage(idx, img)}
                    aria-label={`সংযুক্ত ছবি ${idx + 1} সরান`}
                    title="ছবি সরান"
                    className="absolute top-1 right-1 inline-flex size-6 items-center justify-center rounded-full bg-zinc-900/75 text-white transition-colors hover:bg-red-600"
                  >
                    <X className="size-3.5" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {images.length < MAX_IMAGES && (
        <label
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed px-4 py-6 text-center transition-colors ${
            dragging
              ? "border-[var(--accent-primary)] bg-[var(--accent-soft)]/50"
              : "border-zinc-300 hover:border-[var(--accent-primary)] dark:border-zinc-700 bg-zinc-400/10 hover:bg-zinc-400/25"
          }`}
        >
          <div className="flex size-10 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[var(--accent-ink)]">
            <ImagePlus className="size-5" aria-hidden="true" />
          </div>
          <div className="space-y-0.5">
            <p className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
              ছবি টেনে এনে ছাড়ুন অথবা ক্লিক করে নির্বাচন করুন
            </p>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              JPG, PNG, WebP বা GIF · একসাথে একাধিক ছবি যোগ করা যাবে
            </p>
          </div>
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={(e) => {
              addFiles(Array.from(e.target.files || []));
              e.target.value = "";
            }}
            className="hidden"
          />
        </label>
      )}

      {previews.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {previews.map((item, idx) => (
            <div
              key={`${item.file.name}-${item.file.lastModified}-${idx}`}
              className="group relative overflow-hidden rounded-xl border border-[var(--surface-border)] bg-zinc-100 dark:bg-zinc-900"
            >
              <div className="aspect-4/3 w-full overflow-hidden">
                <img
                  src={item.url}
                  alt={item.file.name}
                  className="size-full object-cover"
                />
              </div>

              {/* Cover badge */}
              {idx === 0 && (
                <span className="absolute top-2 left-2 inline-flex items-center gap-1 rounded-md bg-[var(--accent-primary)] px-2 py-0.5 text-xs font-semibold text-[var(--accent-foreground)] shadow-xs">
                  <Star className="size-3" aria-hidden="true" />
                  কভার
                </span>
              )}

              {/* Remove button */}
              <button
                type="button"
                onClick={() => removeImage(idx)}
                aria-label={`${item.file.name} সরান`}
                className="absolute top-2 right-2 inline-flex size-7 items-center justify-center rounded-full bg-zinc-900/75 text-white transition-colors hover:bg-red-600"
              >
                <X className="size-3.5" />
              </button>

              {/* Footer controls */}
              <div className="flex items-center justify-between gap-1 border-t border-[var(--surface-border)] bg-[var(--surface-card)] px-2 py-1.5 text-xs">
                <span className="truncate text-zinc-600 tabular-nums dark:text-zinc-400">
                  {formatBytes(item.file.size)}
                </span>

                <div className="flex items-center gap-0.5">
                  {idx > 0 && (
                    <button
                      type="button"
                      onClick={() => makeCover(idx)}
                      title="কভার ছবি করুন"
                      aria-label="কভার ছবি করুন"
                      className="rounded p-1 text-zinc-500 hover:bg-zinc-200/70 hover:text-[var(--accent-ink)] dark:hover:bg-zinc-800"
                    >
                      <Star className="size-3.5" />
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveImage(idx, idx - 1)}
                    title="বামে সরান"
                    aria-label="বামে সরান"
                    className="rounded p-1 text-zinc-500 hover:bg-zinc-200/70 disabled:opacity-30 dark:hover:bg-zinc-800"
                  >
                    <ArrowLeft className="size-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === previews.length - 1}
                    onClick={() => moveImage(idx, idx + 1)}
                    title="ডানে সরান"
                    aria-label="ডানে সরান"
                    className="rounded p-1 text-zinc-500 hover:bg-zinc-200/70 disabled:opacity-30 dark:hover:bg-zinc-800"
                  >
                    <ArrowRight className="size-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

interface FileAttachmentSectionProps {
  attachments: File[];
  onChange: (files: File[]) => void;
  existingAttachments?: NormalizedCommunityAttachment[];
  onRemoveExistingAttachment?: (
    index: number,
    item: NormalizedCommunityAttachment,
  ) => void;
}

export function FileAttachmentSection({
  attachments,
  onChange,
  existingAttachments = [],
  onRemoveExistingAttachment,
}: FileAttachmentSectionProps) {
  const [dragging, setDragging] = useState(false);

  const addFiles = (incoming: File[]) => {
    if (!incoming.length) return;
    const valid: File[] = [];

    for (const file of incoming) {
      if (file.size > MAX_ATTACHMENT_SIZE_BYTES) {
        toast.error(`"${file.name}" ১০ মেগাবাইটের বেশি হতে পারবে না।`);
        continue;
      }
      const alreadyAdded = attachments.some(
        (existing) =>
          existing.name === file.name &&
          existing.size === file.size &&
          existing.lastModified === file.lastModified,
      );
      if (!alreadyAdded) {
        valid.push(file);
      }
    }

    if (!valid.length) return;
    const combined = [...attachments, ...valid];
    if (combined.length > MAX_ATTACHMENTS) {
      toast.error(`সর্বোচ্চ ${MAX_ATTACHMENTS}টি ফাইল সংযুক্ত করা যাবে।`);
    }
    onChange(combined.slice(0, MAX_ATTACHMENTS));
  };

  const handleDrop = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setDragging(false);
    addFiles(Array.from(e.dataTransfer.files || []));
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">
          ফাইল সংযুক্ত করুন (ঐচ্ছিক, সর্বোচ্চ {MAX_ATTACHMENTS}টি)
        </label>
        <span className="text-xs text-zinc-500 tabular-nums dark:text-zinc-400">
          {attachments.length}/{MAX_ATTACHMENTS}টি ফাইল · প্রতিটি সর্বোচ্চ ১০ MB
        </span>
      </div>

      {existingAttachments.length > 0 && (
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
            পূর্বে সংযুক্ত ফাইল ({existingAttachments.length}টি):
          </p>
          <div className="space-y-1.5">
            {existingAttachments.map((att, idx) => (
              <div
                key={`${att.id ?? att.url}-${idx}`}
                className="flex items-center justify-between gap-2 rounded-lg border border-[var(--surface-border)] bg-zinc-50 px-3 py-2 text-xs dark:bg-zinc-900"
              >
                <div className="flex min-w-0 items-center gap-2">
                  {getFileIcon(att.name)}
                  <span className="truncate text-zinc-700 dark:text-zinc-300">
                    {att.name}
                  </span>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  {att.size ? (
                    <span className="text-zinc-500 tabular-nums">
                      {formatBytes(att.size)}
                    </span>
                  ) : null}
                  {onRemoveExistingAttachment && (
                    <button
                      type="button"
                      onClick={() => onRemoveExistingAttachment(idx, att)}
                      aria-label={`${att.name} সরান`}
                      title="ফাইল সরান"
                      className="inline-flex size-6 items-center justify-center rounded-md text-zinc-400 transition-colors hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40"
                    >
                      <X className="size-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {attachments.length < MAX_ATTACHMENTS && (
        <label
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-dashed px-4 py-3.5 transition-colors ${
            dragging
              ? "border-[var(--accent-primary)] bg-[var(--accent-soft)]/50"
              : "border-zinc-300 bg-zinc-400/10 hover:border-[var(--accent-primary)] hover:bg-zinc-400/25 dark:border-zinc-700 dark:bg-zinc-900/40 dark:hover:bg-zinc-900"
          }`}
        >
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-zinc-400/10 text-zinc-700 dark:text-zinc-300">
              <Paperclip className="size-4" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-zinc-800 dark:text-zinc-200">
                ডকুমেন্ট বা ফাইল সংযুক্ত করুন
              </p>
              <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">
                PDF, DOC, DOCX, XLS, PPT, TXT, CSV বা ZIP
              </p>
            </div>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[var(--surface-border)] bg-[var(--surface-card)] px-3 py-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-200">
            <UploadCloud className="size-3.5" aria-hidden="true" />
            ফাইল বাছুন
          </span>
          <input
            type="file"
            accept={ACCEPTED_ATTACHMENT_EXTENSIONS}
            multiple
            onChange={(e) => {
              addFiles(Array.from(e.target.files || []));
              e.target.value = "";
            }}
            className="hidden"
          />
        </label>
      )}

      {attachments.length > 0 && (
        <ul className="space-y-2">
          {attachments.map((file, idx) => (
            <li
              key={`${file.name}-${file.lastModified}-${idx}`}
              className="flex items-center justify-between gap-3 rounded-xl border border-[var(--surface-border)] bg-zinc-50/80 px-3.5 py-2.5 text-xs dark:bg-zinc-900/70"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                {getFileIcon(file.name)}
                <div className="min-w-0">
                  <p className="truncate font-medium text-zinc-800 dark:text-zinc-200">
                    {file.name}
                  </p>
                  <p className="text-zinc-500 tabular-nums dark:text-zinc-400">
                    {formatBytes(file.size)}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  onChange(attachments.filter((_, i) => i !== idx))
                }
                aria-label={`${file.name} সরান`}
                className="inline-flex size-7 shrink-0 items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40"
              >
                <X className="size-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
