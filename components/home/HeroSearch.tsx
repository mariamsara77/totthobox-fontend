"use client";

import { Search } from "lucide-react";
import { useSearchModal } from "@/context/SearchModalContext";

/**
 * Search entry for the hero.
 * Opens the global search modal (same as Ctrl/Cmd+K).
 */
export default function HeroSearch() {
  const { openSearchModal } = useSearchModal();

  return (
    <button
      type="button"
      onClick={openSearchModal}
      aria-label="সেবা, টুল বা তথ্য খুঁজুন"
      className="group mx-auto flex min-h-14 w-full max-w-2xl items-center gap-3 rounded-2xl border border-[var(--surface-border)] bg-zinc-400/10 px-3.5 text-left transition-colors hover:bg-zinc-400/15 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] motion-reduce:transition-none"
    >
      <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-zinc-400/15 text-zinc-700 transition-colors group-hover:bg-[var(--accent-soft)] group-hover:text-[var(--accent-ink)] group-focus-visible:bg-[var(--accent-soft)] group-focus-visible:text-[var(--accent-ink)] dark:text-zinc-200">
        <Search
          className="size-4.5"
          strokeWidth={2}
          aria-hidden="true"
        />
      </span>
      <span className="min-w-0 flex-1 truncate text-base text-zinc-600 dark:text-zinc-300">
        ক্যালকুলেটর, কনভার্টার, ছুটি বা হটলাইন খুঁজুন
      </span>
      <kbd className="hidden shrink-0 rounded-lg border border-[var(--surface-border)] bg-zinc-400/15 px-2.5 py-1 font-mono text-xs text-zinc-600 md:inline-block dark:text-zinc-300">
        Ctrl K
      </kbd>
    </button>
  );
}
