"use client";

import type { SearchItem } from "@/types/search";

export type SearchQuickFilter =
  | "all"
  | "tool"
  | "converter"
  | "country"
  | "content";

export const SEARCH_QUICK_FILTERS: Array<{
  id: SearchQuickFilter;
  label: string;
}> = [
  { id: "all", label: "সব" },
  { id: "tool", label: "টুলস" },
  { id: "converter", label: "কনভার্টার" },
  { id: "country", label: "দেশ" },
  { id: "content", label: "তথ্য" },
];

export function matchesQuickFilter(
  item: SearchItem,
  filter: SearchQuickFilter,
): boolean {
  if (filter === "all") return true;
  const type = (item._search_type || "").toLowerCase();
  if (filter === "tool") return type === "tool";
  if (filter === "converter") return type === "converter";
  if (filter === "country") return type === "country";
  // "content" = editorial/reference articles, tourism, history, islam, holiday, signs, etc.
  return !["tool", "converter", "country"].includes(type);
}

interface SearchFilterPillsProps {
  active: SearchQuickFilter;
  onChange: (filter: SearchQuickFilter) => void;
  className?: string;
}

export default function SearchFilterPills({
  active,
  onChange,
  className = "",
}: SearchFilterPillsProps) {
  return (
    <div
      role="group"
      aria-label="অনুসন্ধান ফলাফল ফিল্টার"
      className={`flex min-w-0 items-center gap-1.5 overflow-x-auto pb-1 ${className}`}
    >
      {SEARCH_QUICK_FILTERS.map((pill) => {
        const isActive = active === pill.id;
        return (
          <button
            key={pill.id}
            type="button"
            aria-pressed={isActive}
            onClick={() => onChange(pill.id)}
            className={`inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl px-3.5 py-2 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] sm:min-h-9 sm:px-3 sm:py-1.5 sm:text-sm ${
              isActive
                ? "bg-[var(--accent-primary)] text-[var(--accent-foreground)]"
                : "border border-zinc-200/80 bg-zinc-50 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-800/60 dark:text-zinc-300 dark:hover:bg-zinc-700/70"
            }`}
          >
            {pill.label}
          </button>
        );
      })}
    </div>
  );
}
