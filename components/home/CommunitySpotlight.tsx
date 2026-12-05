import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  HelpCircle,
  Layers,
  MessageSquarePlus,
  Newspaper,
  PenSquare,
} from "lucide-react";

const COMMUNITY_ITEMS = [
  {
    id: "community-article",
    label: "আর্টিকেল",
    description: "নির্বাচিত ব্লগ ও গাইড পড়ুন",
    href: "/community/article",
    icon: BookOpen,
  },
  {
    id: "community-question",
    label: "প্রশ্নোত্তর",
    description: "অন্যের প্রশ্নের উত্তর ও সমাধান",
    href: "/community/question",
    icon: HelpCircle,
  },
  {
    id: "community-all",
    label: "সব",
    description: "সকল কমিউনিটি পোস্ট দেখুন",
    href: "/community",
    icon: Layers,
  },
  {
    id: "community-create",
    label: "লিখুন",
    description: "নতুন পোস্ট তৈরি করুন",
    href: "/community/create",
    icon: MessageSquarePlus,
  },
  // {
  //   id: "community-ask",
  //   label: "প্রশ্ন করুন",
  //   description: "কমিউনিটিকে জিজ্ঞাসা করুন",
  //   href: "/community/create?type=question",
  //   icon: HelpCircle,
  // },
  // {
  //   id: "community-write-article",
  //   label: "আর্টিকেল লিখুন",
  //   description: "অভিজ্ঞতা সবার সাথে শেয়ার করুন",
  //   href: "/community/create?type=article",
  //   icon: PenSquare,
  // },
] as const;

export default function CommunitySpotlight() {
  return (
    <section
      id="community-spotlight"
      aria-labelledby="community-spotlight-heading"
      className="scroll-mt-20 space-y-4 md:scroll-mt-32"
    >
      {/* Header matching CategorySection */}
      <div className="flex items-center justify-between gap-3 border-b border-[var(--surface-border)] pb-3">
        <div className="flex min-w-0 items-center gap-3.5">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-zinc-400/15 text-zinc-700 transition-colors dark:text-zinc-200">
            <Newspaper className="size-5" strokeWidth={2} aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h2
              id="community-spotlight-heading"
              className="truncate text-lg font-semibold leading-snug text-zinc-900 sm:text-xl dark:text-zinc-100"
            >
              জানুন, লিখুন, সমাধান খুঁজুন
            </h2>
            <p className="truncate text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              কমিউনিটি, প্রশ্নোত্তর ও ব্লগ আর্টিকেল
            </p>
          </div>
        </div>

        <Link
          href="/community"
          className="group flex min-h-11 shrink-0 items-center gap-1 rounded-lg px-3 text-sm font-medium text-[var(--accent-ink)] transition-colors hover:bg-[var(--accent-soft)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] motion-reduce:transition-none"
        >
          <span>সব দেখুন</span>
          <ArrowRight
            className="size-3.5 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none"
            strokeWidth={1.75}
            aria-hidden="true"
          />
        </Link>
      </div>

      {/* Category-style Card Grid matching ServiceCard */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {COMMUNITY_ITEMS.map((item) => {
          const ItemIcon = item.icon;
          return (
            <div key={item.id} className="min-w-0">
              <Link
                href={item.href}
                className="group flex min-h-14 items-center gap-3.5 rounded-[var(--radius-lg)] border border-[var(--surface-border)] bg-zinc-400/10 p-3.5 transition-colors hover:bg-zinc-400/15 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] motion-reduce:transition-none"
              >
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-primary)] text-[var(--accent-foreground)] transition-colors sm:size-12 sm:rounded-2xl">
                  <ItemIcon
                    className="size-5"
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                </span>

                <span className="min-w-0 flex-1">
                  <span className="line-clamp-2 block text-sm font-medium leading-snug text-zinc-900 dark:text-zinc-100">
                    {item.label}
                  </span>
                  <span className="mt-0.5 hidden text-xs leading-relaxed text-zinc-600 sm:line-clamp-2 dark:text-zinc-400">
                    {item.description}
                  </span>
                </span>
              </Link>
            </div>
          );
        })}
      </div>
    </section>
  );
}
