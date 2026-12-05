"use client";

import type { FocusEvent, MouseEvent } from "react";
import { Search } from "lucide-react";
import { useSearchModal } from "@/context/SearchModalContext";

interface SearchTriggerProps {
  className?: string;
  collapsed?: boolean;
  onHover?: (
    e: MouseEvent<HTMLElement> | FocusEvent<HTMLElement>,
    label: string,
  ) => void;
  onLeave?: () => void;
  showLabel?: boolean;
}

export default function SearchTrigger({
  className = "",
  collapsed = false,
  onHover,
  onLeave,
  showLabel = false,
}: SearchTriggerProps) {
  const { openSearchModal } = useSearchModal();

  // Sidebar search trigger (expanded field button or collapsed rail icon)
  if (showLabel) {
    return (
      <button
        type="button"
        data-sidebar-row="true"
        data-sidebar-search="true"
        onClick={openSearchModal}
        aria-label="সাইটে অনুসন্ধান করুন"
        onMouseEnter={(e) => onHover?.(e, "অনুসন্ধান (Ctrl+K)")}
        onMouseLeave={onLeave}
        onFocus={(e) => onHover?.(e, "অনুসন্ধান (Ctrl+K)")}
        onBlur={onLeave}
        className={`group flex min-h-10 w-full items-center rounded-lg text-sm transition-colors duration-150 motion-reduce:transition-none ${
          collapsed
            ? "justify-center px-0 text-[var(--text-secondary)] hover:bg-[var(--surface-raised)] hover:text-[var(--text-primary)]"
            : "gap-2 border border-[var(--surface-hairline)] bg-[var(--surface-card)] px-2 text-[var(--text-secondary)] hover:border-[var(--surface-border)] hover:text-[var(--text-primary)]"
        } ${className}`}
      >
        <span
          aria-hidden="true"
          className="flex size-5 shrink-0 items-center justify-center"
        >
          <Search
            className="size-4 text-[var(--text-muted)] transition-colors duration-150 group-hover:text-[var(--text-primary)]"
            strokeWidth={1.5}
          />
        </span>

        {!collapsed && (
          <>
            <span
              data-sidebar-text="true"
              className="min-w-0 flex-1 truncate text-left"
            >
              অনুসন্ধান
            </span>
            <kbd
              data-sidebar-text="true"
              className="hidden shrink-0 rounded border border-[var(--surface-hairline)] bg-[var(--surface-raised)] px-1.5 py-0.5 font-mono text-2xs tabular-nums text-[var(--text-muted)] xl:inline-block"
            >
              Ctrl K
            </kbd>
          </>
        )}
      </button>
    );
  }

  // Default navbar icon button
  return (
    <button
      type="button"
      onClick={openSearchModal}
      aria-label="সাইটে অনুসন্ধান করুন"
      onMouseEnter={(e) => onHover?.(e, "অনুসন্ধান")}
      onMouseLeave={onLeave}
      className={`group flex min-h-11 min-w-11 items-center justify-center rounded-xl p-2 text-sm text-zinc-700 transition-colors duration-200 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800 ${className}`}
    >
      <Search className="h-5 w-5 shrink-0" aria-hidden="true" />
    </button>
  );
}
