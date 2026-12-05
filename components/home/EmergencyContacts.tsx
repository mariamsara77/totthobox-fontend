import Link from "next/link";
import { ArrowRight, Phone, PhoneCall } from "lucide-react";
import { fetchApi } from "@/lib/api/fetcher";
import { CACHE_TAGS, CACHE_TTL } from "@/lib/cache-config";

type SidebarContactCategory = {
  id?: number | string;
  slug?: string;
  name?: string;
  count?: number;
};

const FALLBACK_CATEGORIES: SidebarContactCategory[] = [
  { id: "police", slug: "police", name: "বাংলাদেশ পুলিশ" },
];

async function getContactCategories(): Promise<SidebarContactCategory[]> {
  try {
    const categories = await fetchApi<SidebarContactCategory[]>(
      "/api/sidebar/contact-categories",
      { revalidate: CACHE_TTL.STATIC_CONTENT, tags: [CACHE_TAGS.CONTACTS] },
    );
    if (!Array.isArray(categories) || categories.length === 0) {
      return FALLBACK_CATEGORIES;
    }
    const valid = categories.filter((c) => c?.slug && c?.name);
    if (valid.length === 0) return FALLBACK_CATEGORIES;
    return [...valid].sort((a, b) =>
      a.slug === "police" ? -1 : b.slug === "police" ? 1 : 0,
    );
  } catch {
    return FALLBACK_CATEGORIES;
  }
}

export default async function EmergencyContacts() {
  const categories = await getContactCategories();

  return (
    <section
      id="emergency"
      className="scroll-mt-20 space-y-4 md:scroll-mt-32"
      aria-labelledby="emergency-heading"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--surface-border)] pb-3">
        <div className="flex min-w-0 items-center gap-3.5">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-zinc-400/15 text-zinc-700 dark:text-zinc-200">
            <PhoneCall className="size-5" strokeWidth={2} aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h2
              id="emergency-heading"
              className="truncate text-lg font-semibold leading-snug text-zinc-900 sm:text-xl dark:text-zinc-100"
            >
              জরুরি যোগাযোগ ও হটলাইন
            </h2>
            <p className="truncate text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              বিভাগ অনুযায়ী জরুরি ফোন নম্বর দেখতে যেকোনো মেনুতে ক্লিক করুন
            </p>
          </div>
        </div>

        <a
          href="tel:999"
          className="inline-flex min-h-10 shrink-0 items-center gap-2 rounded-lg border border-[var(--status-danger)]/30 bg-[var(--status-danger-soft)] px-3.5 py-2 text-sm font-semibold tabular-nums text-[var(--status-danger)] transition-colors hover:bg-[var(--status-danger)] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--status-danger)]"
        >
          <PhoneCall className="size-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
          <span>জাতীয় জরুরি সেবা ৯৯৯</span>
        </a>
      </div>

      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {categories.map((cat) => {
          const slug = String(cat.slug);
          const isPolice = slug === "police";
          return (
            <li key={String(cat.id ?? slug)} className="min-w-0">
              <Link
                href={`/contact/${encodeURIComponent(slug)}`}
                className="group flex min-h-14 items-center gap-3.5 rounded-[var(--radius-lg)] border border-[var(--surface-border)] bg-zinc-400/10 p-3.5 transition-colors hover:bg-zinc-400/15 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] motion-reduce:transition-none"
              >
                <span
                  className={`flex size-11 shrink-0 items-center justify-center rounded-xl transition-colors sm:size-12 sm:rounded-2xl ${
                    isPolice
                      ? "bg-[var(--status-danger-soft)] text-[var(--status-danger)] group-hover:bg-[var(--status-danger)] group-hover:text-white group-focus-visible:bg-[var(--status-danger)] group-focus-visible:text-white"
                      : "bg-zinc-400/15 text-zinc-800 group-hover:bg-[var(--accent-primary)] group-hover:text-[var(--accent-foreground)] group-focus-visible:bg-[var(--accent-primary)] group-focus-visible:text-[var(--accent-foreground)] dark:text-zinc-100"
                  }`}
                >
                  {isPolice ? (
                    <PhoneCall className="size-5" strokeWidth={2} aria-hidden="true" />
                  ) : (
                    <Phone className="size-5" strokeWidth={2} aria-hidden="true" />
                  )}
                </span>

                <span className="min-w-0 flex-1">
                  <span className="line-clamp-2 block text-sm font-medium leading-snug text-zinc-900 dark:text-zinc-100">
                    {cat.name}
                  </span>
                  <span className="mt-0.5 hidden text-xs text-zinc-600 sm:block dark:text-zinc-400">
                    সকল নম্বর দেখুন
                  </span>
                </span>

                <ArrowRight
                  className="size-4 shrink-0 text-zinc-400 transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--accent-ink)] motion-reduce:transition-none"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
