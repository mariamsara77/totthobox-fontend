import Link from "next/link";
import Icon from "@/components/ui/Icon";
import ServiceCard from "@/components/home/ServiceCard";
import type { NavCategory } from "@/config/navigation";

interface ReadingHubProps {
  categories: NavCategory[];
}

const FEATURED_ITEM_IDS: Record<string, string[]> = {
  bangladesh: ["bd-history", "bd-tourism"],
  islam: ["islam-basic-guide", "islam-dowan-guide"],
  signs: ["sign-all-signs", "sign-traffic"],
};

const READ_MORE_LINKS: Record<string, string> = {
  bangladesh: "/bangladesh/introduction",
  islam: "/islam/basic",
  signs: "/signs/all",
};

/**
 * Keeps editorial, reference-style content together without changing any of
 * the established category URLs. The individual pages remain independently
 * indexable, while the home page has one clear place to discover them.
 */
export default function ReadingHub({ categories }: ReadingHubProps) {
  return (
    <section
      id="guides"
      className="scroll-mt-20 space-y-5 md:scroll-mt-32"
      aria-labelledby="guides-heading"
    >
      <div className="flex items-start justify-between gap-4 border-b border-zinc-200 pb-4 dark:border-zinc-800">
        <div className="flex min-w-0 items-start gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-[var(--accent-soft-border)] bg-[var(--accent-soft)] text-[var(--accent-ink)]">
            <Icon name="BookOpen" size={19} strokeWidth={1.75} />
          </div>
          <div>
            <p className="text-xs font-medium text-[var(--accent-ink)]">
              পড়ুন ও জানুন
            </p>
            <h2
              id="guides-heading"
              className="mt-0.5 text-lg font-semibold leading-snug text-zinc-900 sm:text-xl dark:text-zinc-100"
            >
              ব্লগ, গাইড ও তথ্যভান্ডার
            </h2>
            <p className="mt-1 max-w-2xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              বাংলাদেশ, ইসলামিক জীবনধারা ও নিরাপত্তা সংকেতের নির্ভরযোগ্য লেখা
              এক জায়গায় পড়ুন।
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        {categories.map((category) => {
          const itemIds = new Set(FEATURED_ITEM_IDS[category.id]);
          const items = category.items.filter((item) => itemIds.has(item.id));

          return (
          <section
            key={category.id}
            className="rounded-[var(--radius-lg)] border border-zinc-200 bg-[var(--surface-card)] p-4 dark:border-zinc-800"
            aria-labelledby={`${category.id}-guides-heading`}
          >
            <div className="mb-3 flex items-center gap-2.5">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                <Icon name={category.icon} size={16} strokeWidth={1.75} />
              </span>
              <div className="min-w-0">
                <h3
                  id={`${category.id}-guides-heading`}
                  className="truncate text-base font-semibold text-zinc-900 dark:text-zinc-100"
                >
                  {category.title}
                </h3>
                <p className="truncate text-xs text-zinc-600 dark:text-zinc-400">
                  {category.description}
                </p>
              </div>
            </div>

            <div className="grid gap-2">
              {items.map((item) => (
                <ServiceCard key={item.id} item={item} />
              ))}
            </div>
            <Link
              href={READ_MORE_LINKS[category.id] ?? category.viewAllHref ?? "/services"}
              className="mt-3 inline-flex min-h-10 items-center text-sm font-semibold text-[var(--accent-ink)] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
            >
              সব লেখা ও তথ্য দেখুন
              <Icon name="ArrowRight" size={15} className="ml-1" strokeWidth={1.75} />
            </Link>
          </section>
          );
        })}
      </div>
    </section>
  );
}
