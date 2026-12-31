"use client";

import { useState } from "react";
import Image from "next/image";
import { ChevronRightIcon } from "@heroicons/react/24/outline";
import {
  ArrowLeftRight,
  BookOpen,
  Calendar,
  FileText,
  Globe,
  Phone,
  Wrench,
} from "lucide-react";
import type { SearchItem } from "@/types/search";

function highlightMatch(text: string, query: string) {
  const cleanQuery = query.trim();
  if (!cleanQuery || cleanQuery.length < 2) return <>{text}</>;

  const tokens = cleanQuery
    .replace(/^[^:]+:/, "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 4);

  if (!tokens.length) return <>{text}</>;

  const pattern = new RegExp(
    `(${tokens.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`,
    "giu",
  );

  return (
    <>
      {text.split(pattern).map((part, i) =>
        tokens.some(
          (t) => part.toLocaleLowerCase() === t.toLocaleLowerCase(),
        ) ? (
          <mark
            key={i}
            className="rounded-xs bg-[var(--accent-soft)] px-0.5 text-[var(--accent-ink)]"
          >
            {part}
          </mark>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </>
  );
}

function SearchItemFallbackIcon({ type }: { type?: string }) {
  const t = (type || "").toLowerCase();
  if (t === "tool") return <Wrench className="size-4 text-[var(--accent-ink)]" aria-hidden="true" />;
  if (t === "converter") return <ArrowLeftRight className="size-4 text-[var(--accent-ink)]" aria-hidden="true" />;
  if (t === "country" || t === "world_clock" || t === "dialing_code")
    return <Globe className="size-4 text-zinc-500 dark:text-zinc-400" aria-hidden="true" />;
  if (t === "calendar" || t === "holiday")
    return <Calendar className="size-4 text-zinc-500 dark:text-zinc-400" aria-hidden="true" />;
  if (t === "contact" || t === "emergency")
    return <Phone className="size-4 text-zinc-500 dark:text-zinc-400" aria-hidden="true" />;
  if (t === "article" || t === "community" || t === "question")
    return <FileText className="size-4 text-zinc-500 dark:text-zinc-400" aria-hidden="true" />;
  return <BookOpen className="size-4 text-zinc-500 dark:text-zinc-400" aria-hidden="true" />;
}

interface SearchResultItemProps {
  item: SearchItem;
  index: number;
  selected: boolean;
  query: string;
  onSelect: () => void;
  onHover: () => void;
}

export default function SearchResultItem({
  item,
  index,
  selected,
  query,
  onSelect,
  onHover,
}: SearchResultItemProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const showThumbnail = Boolean(item._search_image) && !imgFailed;

  return (
    <button
      type="button"
      data-search-index={index}
      onClick={onSelect}
      onMouseEnter={onHover}
      className={`group flex min-h-12 w-full items-center gap-3 rounded-[var(--radius-lg)] px-3 py-2.5 text-left transition-colors duration-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] ${
        selected
          ? "bg-zinc-100/90 dark:bg-zinc-800/70"
          : "hover:bg-zinc-50 dark:hover:bg-zinc-400/10"
      }`}
      aria-current={selected ? "true" : undefined}
    >
      <div
        className={`flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-lg border transition-colors ${
          selected
            ? "border-zinc-300/70 bg-white dark:border-zinc-600 dark:bg-zinc-800"
            : "border-zinc-200/70 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-800/50"
        }`}
      >
        {showThumbnail ? (
          <Image
            src={item._search_image as string}
            alt=""
            width={36}
            height={36}
            loading="lazy"
            onError={() => setImgFailed(true)}
            className="size-full object-cover"
          />
        ) : (
          <SearchItemFallbackIcon type={item._search_type} />
        )}
      </div>

      <span className="min-w-0 flex-1">
        <span
          className={`block truncate text-sm font-medium leading-snug ${
            selected
              ? "text-zinc-950 dark:text-white"
              : "text-zinc-800 dark:text-zinc-200"
          }`}
        >
          {highlightMatch(item._search_title, query)}
        </span>
        {item._search_subtitle && (
          <span className="mt-0.5 block truncate text-xs text-zinc-500 dark:text-zinc-400">
            {item._search_subtitle}
          </span>
        )}
      </span>

      <span className="hidden shrink-0 rounded-md border border-zinc-200/70 bg-zinc-50 px-2 py-0.5 text-xs font-medium text-zinc-500 sm:block dark:border-zinc-800 dark:bg-zinc-800/60 dark:text-zinc-400">
        {item._search_label}
      </span>

      <ChevronRightIcon
        aria-hidden="true"
        className={`size-3.5 shrink-0 transition-[transform,color] duration-100 ${
          selected
            ? "translate-x-0.5 text-zinc-500 dark:text-zinc-300"
            : "text-zinc-300 dark:text-zinc-700"
        }`}
      />
    </button>
  );
}
