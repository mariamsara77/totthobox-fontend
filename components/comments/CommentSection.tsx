"use client";

import dynamic from "next/dynamic";
import { useInView } from "react-intersection-observer";
import type { CommentableType } from "@/types/comments";

const CommentSectionBody = dynamic(
  () => import("@/components/comments/CommentSectionBody"),
  {
    ssr: false,
    loading: () => (
      <div
        aria-busy="true"
        className="space-y-3 rounded-2xl border border-zinc-200 bg-[var(--surface-card)] p-4 sm:p-6 dark:border-zinc-800"
      >
        <div className="h-6 w-44 animate-pulse rounded-lg bg-zinc-200/70 dark:bg-zinc-800" />
        <div className="h-24 animate-pulse rounded-xl bg-zinc-100 dark:bg-zinc-900" />
      </div>
    ),
  },
);

export interface CommentSectionProps {
  type: CommentableType;
  id: number | string;
  title?: string;
  defaultOpen?: boolean;
  eager?: boolean;
  onCountChange?: (
    count: number | null,
    meta: { isLoading: boolean; error: boolean },
  ) => void;
  className?: string;
}

export default function CommentSection({
  type,
  id,
  title,
  defaultOpen = true,
  eager = false,
  onCountChange,
  className = "",
}: CommentSectionProps) {
  const { ref, inView } = useInView({
    triggerOnce: true,
    rootMargin: "240px 0px",
    skip: eager,
  });

  const normalizedId = String(id ?? "").trim();
  if (
    !normalizedId ||
    normalizedId === "undefined" ||
    normalizedId === "null"
  ) {
    return null;
  }

  const shouldRenderBody = eager || inView;

  return (
    <section
      ref={ref}
      aria-label={title || "মন্তব্য ও আলোচনা"}
      className={className}
    >
      {shouldRenderBody ? (
        <CommentSectionBody
          type={type}
          id={id}
          title={title}
          defaultOpen={defaultOpen}
          eager={eager}
          onCountChange={onCountChange}
        />
      ) : (
        <div className="rounded-2xl border border-zinc-200 bg-[var(--surface-card)] p-4 sm:p-6 dark:border-zinc-800">
          <div className="h-6 w-44 rounded-lg bg-zinc-200/60 dark:bg-zinc-800/80" />
        </div>
      )}
    </section>
  );
}
