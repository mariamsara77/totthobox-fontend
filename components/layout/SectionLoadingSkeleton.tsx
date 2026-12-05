import React from "react";

export default function SectionLoadingSkeleton({
  title = "তথ্য লোড হচ্ছে...",
  cardCount = 8,
}: {
  title?: string;
  cardCount?: number;
}) {
  return (
    <div
      className="mx-auto w-full max-w-2xl overflow-x-hidden px-3 py-6 space-y-6 animate-pulse sm:px-4 sm:py-8"
      aria-busy="true"
      aria-label={title}
    >
      {/* Header Skeleton matching PageHeader */}
      <div className="flex items-start gap-3.5 pb-4">
        <div className="size-11 shrink-0 rounded-2xl bg-zinc-400/15" />
        <div className="min-w-0 flex-1 space-y-2.5 pt-0.5">
          <div className="h-6 w-48 sm:w-64 rounded-lg bg-zinc-400/15" />
          <div className="h-4 w-full max-w-sm rounded-md bg-zinc-400/10" />
        </div>
      </div>

      {/* Content-aware 2-column Card Grid Skeleton */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {Array.from({ length: cardCount }).map((_, i) => (
          <div
            key={i}
            className="flex min-w-0 items-center gap-3.5 rounded-2xl bg-zinc-400/10 p-3.5"
          >
            <div className="size-11 shrink-0 rounded-xl bg-zinc-400/15 sm:size-12 sm:rounded-2xl" />
            <div className="min-w-0 flex-1 space-y-2">
              <div className="h-4 w-3/4 rounded-md bg-zinc-400/15" />
              <div className="h-3 w-full rounded-md bg-zinc-400/10" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
