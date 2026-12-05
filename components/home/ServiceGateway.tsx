import Link from "next/link";
import Icon from "@/components/ui/Icon";
import type { NavCategory } from "@/config/navigation";

interface ServiceGatewayProps {
  categories: NavCategory[];
}

const ACTION_LABELS: Record<string, string> = {
  tools: "টুলস দেখুন",
  converter: "কনভার্টার খুলুন",
  international: "আন্তর্জাতিক তথ্য দেখুন",
};

/**
 * The home page is a starting point, not a duplicate directory. Each card
 * leads to the complete service collection without making visitors scan every
 * tool before they can choose a direction.
 */
export default function ServiceGateway({ categories }: ServiceGatewayProps) {
  return (
    <section
      id="services"
      className="scroll-mt-20 space-y-4 md:scroll-mt-32"
      aria-labelledby="services-heading"
    >
      <div className="max-w-2xl">
        <p className="text-xs font-medium text-[var(--accent-ink)]">
          প্রয়োজনীয় সেবা
        </p>
        <h2
          id="services-heading"
          className="mt-1 text-xl font-semibold text-zinc-900 sm:text-2xl dark:text-zinc-100"
        >
          কাজের ধরন বেছে নিন
        </h2>
        <p className="mt-1.5 text-sm leading-7 text-zinc-600 dark:text-zinc-400">
          একবারে সব টুল দেখানোর বদলে, আপনার কাজের সঙ্গে মিলিয়ে সঠিক বিভাগে যান।
        </p>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        {categories.map((category) => (
          <Link
            key={category.id}
            href={category.viewAllHref ?? "/services"}
            className="group flex min-h-40 flex-col justify-between rounded-[var(--radius-lg)] border border-zinc-200 bg-[var(--surface-card)] p-5 transition-colors hover:border-[var(--accent-soft-border)] hover:bg-[var(--surface-raised)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] dark:border-zinc-800"
          >
            <div>
              <span className="flex size-10 items-center justify-center rounded-lg bg-[var(--accent-soft)] text-[var(--accent-ink)]">
                <Icon name={category.icon} size={20} strokeWidth={1.75} />
              </span>
              <h3 className="mt-4 text-lg font-semibold text-zinc-900 dark:text-zinc-100">
                {category.title}
              </h3>
              <p className="mt-1.5 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
                {category.description}
              </p>
            </div>
            <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--accent-ink)]">
              {ACTION_LABELS[category.id] ?? "বিভাগটি দেখুন"}
              <Icon
                name="ArrowRight"
                size={16}
                strokeWidth={1.75}
                className="transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none"
              />
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
