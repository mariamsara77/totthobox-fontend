import Link from "next/link";

export interface ContributorsSectionItem {
  id?: number | string;
  name: string;
  slug: string;
  profession?: string | null;
}

export interface ContributorsSectionSource {
  name?: string;
  title?: string;
  url?: string;
}

interface ContributorsSectionProps {
  creators?: ContributorsSectionItem[] | null;
  author?: { name: string; slug?: string | null; profession?: string | null } | null;
  reviewer?: string | null;
  sources?: Array<ContributorsSectionSource | string> | null;
  publishedAt?: string | null;
  updatedAt?: string | null;
  className?: string;
}

export function formatBanglaDate(value?: string | null): string | null {
  if (!value || typeof value !== "string") return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;

  try {
    return new Intl.DateTimeFormat("bn-BD", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(date);
  } catch {
    return null;
  }
}

export default function ContributorsSection({
  creators,
  author,
  reviewer,
  sources,
  publishedAt,
  updatedAt,
  className = "",
}: ContributorsSectionProps) {
  const validCreators = Array.isArray(creators)
    ? creators.filter((c) => c && c.name && c.slug)
    : [];
  const validSources = Array.isArray(sources) ? sources.filter(Boolean) : [];
  const formattedPublished = formatBanglaDate(publishedAt);
  const formattedDate = formatBanglaDate(updatedAt);

  return (
    <aside
      aria-label="অবদানকারী ও সংশোধন তথ্য"
      className={`rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-zinc-400/10 p-4 sm:p-5 space-y-3 text-xs sm:text-sm text-zinc-700 dark:text-zinc-300 ${className}`}
    >
      {author?.name ? (
        <p className="leading-relaxed">
          <span className="font-semibold text-zinc-900 dark:text-zinc-100">লেখক: </span>
          {author.slug ? (
            <Link
              href={`/users/${encodeURIComponent(author.slug)}`}
              className="font-medium text-[var(--accent-ink)] hover:underline"
            >
              {author.name}
            </Link>
          ) : (
            <span>{author.name}</span>
          )}
          {author.profession ? (
            <span className="text-zinc-500 dark:text-zinc-400"> ({author.profession})</span>
          ) : null}
        </p>
      ) : validCreators.length === 0 ? (
        <p className="text-xs text-zinc-600 dark:text-zinc-400">
          প্রকাশনা:{" "}
          <Link href="/authors" className="font-medium text-[var(--accent-ink)] hover:underline">
            Totthobox সম্পাদকীয় দল
          </Link>
        </p>
      ) : null}

      {reviewer && (
        <p className="text-xs text-zinc-600 dark:text-zinc-400">
          <span className="font-semibold text-zinc-800 dark:text-zinc-200">পর্যালোচক: </span>
          {reviewer}
        </p>
      )}

      {validCreators.length > 0 && (
        <div className="space-y-1.5">
          <h2 className="font-semibold text-zinc-900 dark:text-zinc-100">
            এই পেজে অবদান রেখেছেন
          </h2>
          <p className="leading-relaxed">
            {validCreators.map((creator, index) => (
              <span key={creator.id ?? creator.slug}>
                {index > 0 && ", "}
                <Link
                  href={`/users/${encodeURIComponent(creator.slug)}`}
                  className="font-medium text-[var(--accent-ink)] hover:underline"
                >
                  {creator.name}
                </Link>
                {creator.profession ? (
                  <span className="text-zinc-500 dark:text-zinc-400">
                    {" "}
                    ({creator.profession})
                  </span>
                ) : null}
              </span>
            ))}
          </p>
        </div>
      )}

      {validSources.length > 0 && (
        <div className="space-y-1 text-xs text-zinc-600 dark:text-zinc-400">
          <p className="font-semibold text-zinc-800 dark:text-zinc-200">তথ্যসূত্র:</p>
          <ul className="list-disc pl-4 space-y-0.5">
            {validSources.map((src, idx) => {
              if (typeof src === "string") return <li key={idx}>{src}</li>;
              const label = src.title || src.name || src.url;
              if (!label) return null;
              return (
                <li key={idx}>
                  {src.url ? (
                    <a
                      href={src.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline text-[var(--accent-ink)]"
                    >
                      {label}
                    </a>
                  ) : (
                    label
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {(formattedPublished || formattedDate) && (
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-zinc-500 dark:text-zinc-400">
          {formattedPublished && <span>প্রকাশিত: {formattedPublished}</span>}
          {formattedDate && <span>শেষ হালনাগাদ: {formattedDate}</span>}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-zinc-600 dark:text-zinc-400 pt-1 border-t border-zinc-200/60 dark:border-zinc-800/60">
        <Link
          href="/contact-us"
          className="font-medium text-[var(--accent-ink)] hover:underline"
        >
          তথ্যে ভুল পেলে আমাদের জানান
        </Link>
        <Link href="/editorial-policy" className="hover:underline">
          সম্পাদকীয় নীতিমালা
        </Link>
        <Link href="/corrections-policy" className="hover:underline">
          সংশোধন নীতিমালা
        </Link>
      </div>
    </aside>
  );
}
