"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Award, Briefcase, Calendar } from "lucide-react";
import { toAbsoluteImageUrl } from "@/lib/seo/image-seo";

export const PROFILE_GRID_CLASS =
  "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4";

export interface PersonCategory {
  id: number;
  name: string;
}

export interface PersonProfileItem {
  id: number;
  name: string;
  slug: string;
  image_url?: string | null;
  categories?: PersonCategory[];
  is_current?: boolean;
  current_role?: string | null;
  role_from_year?: string | null;
  views_count?: number;
  /** Optional enriched fields populated from detail endpoint or backend list API */
  summary?: string | null;
  active_era?: string | null;
  birth_year?: string | null;
  death_year?: string | null;
  achievement_tag?: string | null;
  updated_at?: string | null;
}

function firstGrapheme(word: string): string {
  if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
    const segmenter = new Intl.Segmenter("bn", { granularity: "grapheme" });
    const first = segmenter.segment(word)[Symbol.iterator]().next();
    if (!first.done && first.value?.segment) {
      return first.value.segment;
    }
  }
  return Array.from(word)[0] ?? "";
}

export function getNameInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "?";
  if (words.length === 1) return firstGrapheme(words[0]).toUpperCase();
  const first = firstGrapheme(words[0]);
  const last = firstGrapheme(words[words.length - 1]);
  return `${first}${last}`.toUpperCase();
}

export interface PersonProfileCardProps {
  person: PersonProfileItem;
  headingLevel?: "h2" | "h3";
  priority?: boolean;
}

function formatEraLabel(person: PersonProfileItem): string | null {
  if (person.active_era?.trim()) return person.active_era.trim();
  const birth = person.birth_year?.trim();
  const death = person.death_year?.trim();
  if (birth && death) return `${birth} – ${death}`;
  if (birth) return `জন্ম: ${birth}`;
  if (person.role_from_year?.trim()) {
    return person.is_current
      ? `${person.role_from_year.trim()} – বর্তমান`
      : person.role_from_year.trim();
  }
  return null;
}

export default function PersonProfileCard({
  person,
  headingLevel = "h3",
  priority = false,
}: PersonProfileCardProps) {
  const [imageFailed, setImageFailed] = useState(false);

  const displayName = person.name.trim();
  const role = person.current_role?.trim() || null;
  const cleanCategories = (person.categories ?? [])
    .map((c) => ({ ...c, name: c.name.trim() }))
    .filter((c) => c.name.length > 0);
  const primaryCategory = cleanCategories[0]?.name || null;
  const extraCategoriesCount = Math.max(0, cleanCategories.length - 1);
  const summary = person.summary?.trim() || null;
  const eraLabel = formatEraLabel(person);
  const achievementTag = person.achievement_tag?.trim() || null;
  const imageSrc = toAbsoluteImageUrl(person.image_url);
  const showImage = Boolean(imageSrc) && !imageFailed;
  const Heading = headingLevel;

  const altParts = [displayName];
  if (role) {
    altParts.push(role);
  } else if (primaryCategory) {
    altParts.push(primaryCategory);
  }
  const imageAlt = `${altParts.join(" — ")} এর প্রতিকৃতি`;

  const href = `/bangladesh/public-figure/${encodeURIComponent(person.slug)}`;

  // True image-less editorial variant (zero empty boxes or fake avatars)
  if (!showImage || !imageSrc) {
    return (
      <Link
        href={href}
        className="group flex h-full flex-col justify-between gap-3 rounded-r-[var(--radius-lg)] rounded-l-sm border border-[var(--surface-border)] border-l-2 border-l-[var(--accent-primary)] bg-zinc-400/5 p-4 transition-colors hover:border-zinc-400/40 hover:bg-zinc-400/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface-bg)] motion-reduce:transition-none dark:bg-zinc-900/50 dark:hover:bg-zinc-800/60"
      >
        <div className="flex flex-col gap-2">
          {primaryCategory && (
            <span className="inline-flex w-fit max-w-full items-center gap-1 rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 text-xs font-medium text-[var(--accent-ink)]">
              <span className="truncate">{primaryCategory}</span>
              {extraCategoriesCount > 0 && (
                <span className="shrink-0 opacity-80">
                  +{extraCategoriesCount}
                </span>
              )}
            </span>
          )}

          <Heading className="line-clamp-2 text-base font-bold leading-snug text-zinc-900 transition-colors group-hover:text-[var(--accent-ink)] dark:text-zinc-100 motion-reduce:transition-none">
            {displayName}
          </Heading>

          {(role || eraLabel) && (
            <div className="flex flex-col gap-1 text-xs text-zinc-600 dark:text-zinc-400">
              {role && (
                <p className="flex items-center gap-1.5 leading-snug">
                  <Briefcase
                    className="size-3.5 shrink-0 opacity-75"
                    aria-hidden="true"
                  />
                  <span className="line-clamp-1">{role}</span>
                </p>
              )}
              {eraLabel && (
                <p className="flex items-center gap-1.5 leading-snug">
                  <Calendar
                    className="size-3.5 shrink-0 opacity-75"
                    aria-hidden="true"
                  />
                  <span className="line-clamp-1">{eraLabel}</span>
                </p>
              )}
            </div>
          )}

          {summary && (
            <p className="line-clamp-3 text-xs leading-relaxed text-zinc-600 dark:text-zinc-300">
              {summary}
            </p>
          )}
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-zinc-200/70 pt-2.5 dark:border-zinc-800/70">
          {achievementTag ? (
            <span className="inline-flex min-w-0 items-center gap-1 rounded-md bg-[var(--accent-soft)] px-2 py-0.5 text-xs font-medium text-[var(--accent-ink)]">
              <Award className="size-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">{achievementTag}</span>
            </span>
          ) : (
            <span className="text-xs font-medium text-zinc-600 transition-colors group-hover:text-[var(--accent-ink)] dark:text-zinc-400">
              প্রোফাইল দেখুন
            </span>
          )}
          <ArrowRight
            className="size-4 shrink-0 text-zinc-400 transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--accent-ink)]"
            aria-hidden="true"
          />
        </div>
      </Link>
    );
  }

  return (
    <Link
      href={href}
      className="group flex h-full flex-col overflow-hidden rounded-[var(--radius-lg)] border border-[var(--surface-border)] bg-zinc-400/5 transition-colors hover:border-zinc-400/40 hover:bg-zinc-400/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface-bg)] motion-reduce:transition-none dark:bg-zinc-900/50 dark:hover:bg-zinc-800/60"
    >
      <div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden bg-zinc-400/10 sm:aspect-[5/4]">
        <Image
          src={imageSrc}
          alt={imageAlt}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, (max-width: 1280px) 33vw, 25vw"
          priority={priority}
          onError={() => setImageFailed(true)}
          className="object-cover object-[50%_20%] transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transition-none"
        />
        {primaryCategory && (
          <span className="absolute left-2.5 top-2.5 inline-flex max-w-[85%] items-center gap-1 rounded-full bg-zinc-950/75 px-2.5 py-0.5 text-xs font-medium text-white backdrop-blur-sm">
            <span className="truncate">{primaryCategory}</span>
            {extraCategoriesCount > 0 && (
              <span className="shrink-0 opacity-80">
                +{extraCategoriesCount}
              </span>
            )}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-2 p-3.5 sm:p-4">
        <Heading className="line-clamp-2 text-base font-bold leading-snug text-zinc-900 transition-colors group-hover:text-[var(--accent-ink)] dark:text-zinc-100 motion-reduce:transition-none">
          {displayName}
        </Heading>

        {(role || eraLabel) && (
          <div className="flex flex-col gap-1 text-xs text-zinc-600 dark:text-zinc-400">
            {role && (
              <p className="flex items-center gap-1.5 leading-snug">
                <Briefcase
                  className="size-3.5 shrink-0 opacity-75"
                  aria-hidden="true"
                />
                <span className="line-clamp-1">{role}</span>
              </p>
            )}
            {eraLabel && (
              <p className="flex items-center gap-1.5 leading-snug">
                <Calendar
                  className="size-3.5 shrink-0 opacity-75"
                  aria-hidden="true"
                />
                <span className="line-clamp-1">{eraLabel}</span>
              </p>
            )}
          </div>
        )}

        {summary && (
          <p className="line-clamp-2 text-xs leading-relaxed text-zinc-600 dark:text-zinc-300">
            {summary}
          </p>
        )}

        {achievementTag && (
          <p className="mt-auto inline-flex w-fit max-w-full items-center gap-1 rounded-md bg-[var(--accent-soft)] px-2 py-1 text-xs font-medium text-[var(--accent-ink)]">
            <Award className="size-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">{achievementTag}</span>
          </p>
        )}
      </div>
    </Link>
  );
}
