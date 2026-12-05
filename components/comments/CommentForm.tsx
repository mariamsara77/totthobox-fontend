"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import { Lock, Send } from "lucide-react";
import { COMMENT_MAX_LENGTH, COMMENT_MIN_LENGTH } from "@/config/commentables";
import { useAuth } from "@/context/AuthContext";
import { useAuthModal } from "@/context/AuthModalContext";
import { CommentApiError } from "@/lib/comments";

interface CommentFormProps {
  onSubmit: (content: string) => Promise<void>;
  initialValue?: string;
  placeholder?: string;
  submitLabel?: string;
  submittingLabel?: string;
  cancelLabel?: string;
  onCancel?: () => void;
  autoFocus?: boolean;
  compact?: boolean;
  ariaLabel?: string;
}

export function CommentForm({
  onSubmit,
  initialValue = "",
  placeholder = "আপনার মতামত বা মন্তব্য লিখুন...",
  submitLabel = "মন্তব্য প্রকাশ করুন",
  submittingLabel = "পাঠানো হচ্ছে...",
  cancelLabel = "বাতিল",
  onCancel,
  autoFocus = false,
  compact = false,
  ariaLabel = "মন্তব্য লিখুন",
}: CommentFormProps) {
  const { isLoggedIn } = useAuth();
  const { openLoginModal } = useAuthModal();

  const [content, setContent] = useState(initialValue);
  const [submitting, setSubmitting] = useState(false);
  const [fieldError, setFieldError] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const adjustHeight = useCallback(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 220)}px`;
  }, []);

  useEffect(() => {
    adjustHeight();
  }, [content, adjustHeight]);

  useEffect(() => {
    if (autoFocus && textareaRef.current) {
      textareaRef.current.focus();
      const len = textareaRef.current.value.length;
      textareaRef.current.setSelectionRange(len, len);
    }
  }, [autoFocus]);

  if (!isLoggedIn) {
    return (
      <div className="flex flex-col items-start justify-between gap-3 rounded-xl border border-zinc-200 bg-zinc-50 p-4 sm:flex-row sm:items-center dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-400">
          <Lock
            className="size-4 shrink-0 text-[var(--accent-ink)]"
            aria-hidden="true"
          />
          <span>মন্তব্য করতে লগইন করুন</span>
        </div>
        <button
          type="button"
          onClick={() =>
            openLoginModal({
              reason: "মন্তব্য করতে অনুগ্রহ করে লগইন করুন।",
            })
          }
          className="inline-flex min-h-9 shrink-0 items-center rounded-xl bg-[var(--accent-primary)] px-4 py-1.5 text-xs font-semibold text-[var(--accent-foreground)] transition-colors hover:bg-[var(--accent-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
        >
          মন্তব্য করতে লগইন করুন
        </button>
      </div>
    );
  }

  const trimmedLength = content.trim().length;
  const charCount = content.length;
  const isOverLimit = charCount > COMMENT_MAX_LENGTH;
  const isTooShort = trimmedLength > 0 && trimmedLength < COMMENT_MIN_LENGTH;
  const canSubmit =
    !submitting &&
    trimmedLength >= COMMENT_MIN_LENGTH &&
    charCount <= COMMENT_MAX_LENGTH;

  const submitContent = async () => {
    if (submitting) return;
    const trimmed = content.trim();

    if (trimmed.length < COMMENT_MIN_LENGTH) {
      setFieldError(
        `মন্তব্য কমপক্ষে ${COMMENT_MIN_LENGTH} অক্ষরের হতে হবে।`,
      );
      return;
    }
    if (content.length > COMMENT_MAX_LENGTH) {
      setFieldError(
        `মন্তব্য সর্বোচ্চ ${COMMENT_MAX_LENGTH} অক্ষরের মধ্যে হতে হবে।`,
      );
      return;
    }

    setSubmitting(true);
    setFieldError(null);
    try {
      await onSubmit(trimmed);
      if (!initialValue) {
        setContent("");
      }
    } catch (err) {
      if (err instanceof CommentApiError && err.status === 422) {
        const contentError =
          err.errors?.content?.[0] ??
          Object.values(err.errors ?? {})[0]?.[0] ??
          err.message;
        setFieldError(contentError);
      } else if (err instanceof CommentApiError && err.status === 429) {
        setFieldError("একটু পরে আবার চেষ্টা করুন।");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    void submitContent();
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
      e.preventDefault();
      void submitContent();
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-2" noValidate>
      <div>
        <textarea
          ref={textareaRef}
          value={content}
          onChange={(e) => {
            setContent(e.target.value);
            if (fieldError) setFieldError(null);
          }}
          onKeyDown={handleKeyDown}
          rows={compact ? 2 : 3}
          disabled={submitting}
          maxLength={COMMENT_MAX_LENGTH + 50}
          placeholder={placeholder}
          aria-label={ariaLabel}
          aria-invalid={Boolean(fieldError || isOverLimit)}
          className="w-full resize-none overflow-y-auto rounded-xl border border-zinc-200 bg-zinc-50 p-3 text-sm leading-relaxed text-zinc-900 placeholder:text-zinc-400 focus:border-[var(--accent-primary)] focus:bg-[var(--surface-card)] focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
        />

        {fieldError && (
          <p
            role="alert"
            className="mt-1.5 text-xs font-medium text-[var(--status-danger)]"
          >
            {fieldError}
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs">
          <span
            className={`tabular-nums ${
              isOverLimit
                ? "font-semibold text-[var(--status-danger)]"
                : isTooShort
                  ? "text-amber-600 dark:text-amber-400"
                  : "text-zinc-500 dark:text-zinc-400"
            }`}
          >
            {charCount}/{COMMENT_MAX_LENGTH}
          </span>
          <span className="hidden text-zinc-400 sm:inline dark:text-zinc-500">
            · Ctrl+Enter দিয়ে পাঠান
          </span>
        </div>

        <div className="flex items-center gap-2">
          {onCancel && (
            <button
              type="button"
              disabled={submitting}
              onClick={onCancel}
              className="rounded-lg px-3 py-1.5 text-xs font-medium text-zinc-600 transition-colors hover:bg-zinc-100 disabled:opacity-50 dark:text-zinc-400 dark:hover:bg-zinc-800"
            >
              {cancelLabel}
            </button>
          )}
          <button
            type="submit"
            disabled={!canSubmit}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-4 py-1.5 text-xs font-semibold text-[var(--accent-foreground)] transition-colors hover:bg-[var(--accent-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Send className="size-3.5" aria-hidden="true" />
            {submitting ? submittingLabel : submitLabel}
          </button>
        </div>
      </div>
    </form>
  );
}
