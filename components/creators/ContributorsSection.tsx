import Link from "next/link";

export interface ContributorsSectionItem {
  id?: number | string;
  name: string;
  slug: string;
  profession?: string | null;
}

interface ContributorsSectionProps {
  creators?: ContributorsSectionItem[] | null;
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
  updatedAt,
  className = "",
}: ContributorsSectionProps) {
  const validCreators = Array.isArray(creators)
    ? creators.filter((c) => c && c.name && c.slug)
    : [];
  const formattedDate = formatBanglaDate(updatedAt);

  return (
    <aside
      aria-label="অবদানকারী ও সংশোধন তথ্য"
      className={`rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-zinc-400/10 p-4 sm:p-5 space-y-3 text-xs sm:text-sm text-zinc-700 dark:text-zinc-300 ${className}`}
    >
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

      {formattedDate && (
        <p className="text-xs text-zinc-500 dark:text-zinc-400">
          শেষ হালনাগাদ: {formattedDate}
        </p>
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
