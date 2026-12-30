"use client";

import Link from "next/link";
import { Calendar, User } from "lucide-react";
import CardThumb from "@/components/CardThumb";

export const CONTENT_CARD_GRID_CLASS =
  "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3";

function stripExcerptHtml(value: string): string {
  return value
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/\s+/g, " ")
    .trim();
}

export interface ContentCardProps {
  href: string;
  title: string;
  category?: string | null;
  excerpt?: string | null;
  /** Raw HTML used both for excerpt text (if `excerpt` omitted) and fallback image extraction. */
  html?: string | null;
  imageUrl?: string | null;
  firstMediaUrl?: string | null;
  section?: string;
  date?: string | null;
  author?: string | null;
  /** Optional single-line extra metadata (e.g. location or era/year). Only shown if real. */
  meta?: string | null;
  /** Optional heading level. Defaults to `h2`. */
  headingLevel?: "h2" | "h3";
  /** Set `true` for first-row cards to avoid lazy-loading above-the-fold images. */
  priority?: boolean;
  /** Use `contain` for signs or flags so nothing gets cropped. */
  objectFit?: "cover" | "contain";
  /** Use `top` for portrait cards (e.g. public figures) to avoid cropping faces. */
  objectPosition?: "center" | "top";
}

export default function ContentCard({
  href,
  title,
  category,
  excerpt,
  html,
  imageUrl,
  firstMediaUrl,
  section,
  date,
  author,
  meta,
  headingLevel = "h2",
  priority = false,
  objectFit = "cover",
  objectPosition = "center",
}: ContentCardProps) {
  const cleanExcerpt = excerpt
    ? stripExcerptHtml(excerpt)
    : html
      ? stripExcerptHtml(html)
      : "";

  const Heading = headingLevel;

  return (
    <Link
      href={href}
      className="group flex h-full flex-col overflow-hidden rounded-[var(--radius-lg)] border border-[var(--surface-border)] bg-zinc-400/10 transition-colors hover:bg-zinc-400/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface-bg)] motion-reduce:transition-none"
    >
      <div className="relative aspect-video w-full shrink-0 overflow-hidden bg-zinc-400/15">
        <CardThumb
          html={html}
          imageUrl={imageUrl}
          firstMediaUrl={firstMediaUrl}
          title={title}
          section={section}
          priority={priority}
          objectFit={objectFit}
          objectPosition={objectPosition}
          className="transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transition-none"
        />
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        {category && (
          <span className="w-fit rounded-md bg-[var(--accent-soft)] px-2 py-0.5 text-xs font-medium text-[var(--accent-ink)]">
            {category}
          </span>
        )}

        <Heading className="line-clamp-2 text-base font-semibold leading-snug text-zinc-900 group-hover:text-[var(--accent-ink)] dark:text-zinc-100">
          {title}
        </Heading>

        {cleanExcerpt && (
          <p className="line-clamp-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
            {cleanExcerpt}
          </p>
        )}

        {(meta || date || author) && (
          <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-zinc-400/15 pt-2.5 text-xs text-zinc-500 dark:text-zinc-400">
            {meta && <span className="truncate">{meta}</span>}
            {author && (
              <span className="inline-flex items-center gap-1 truncate">
                <User className="size-3 shrink-0" aria-hidden="true" />
                {author}
              </span>
            )}
            {date && (
              <span className="inline-flex items-center gap-1 truncate">
                <Calendar className="size-3 shrink-0" aria-hidden="true" />
                {date}
              </span>
            )}
          </div>
        )}
      </div>
    </Link>
  );
}
