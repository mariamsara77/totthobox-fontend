import Link from "next/link";
import Icon from "@/components/ui/Icon";
import type { NavItem } from "@/config/navigation";
import ServiceCard from "@/components/home/ServiceCard";

interface CategorySectionProps {
  id: string;
  title: string;
  subtitle: string;
  iconName: string;
  viewAllHref?: string;
  items: NavItem[];
}

export default function CategorySection({
  id,
  title,
  subtitle,
  iconName,
  viewAllHref,
  items,
}: CategorySectionProps) {
  if (!items?.length) return null;

  return (
    <section
      id={id}
      className="scroll-mt-20 space-y-4 md:scroll-mt-32"
      aria-labelledby={`${id}-heading`}
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-3 border-b border-[var(--surface-border)] pb-3">
        <div className="flex min-w-0 items-center gap-3.5">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-zinc-400/15 text-zinc-700 transition-colors dark:text-zinc-200">
            <Icon name={iconName} size={20} strokeWidth={2} />
          </div>
          <div className="min-w-0">
            <h2
              id={`${id}-heading`}
              className="truncate text-lg font-semibold leading-snug text-zinc-900 sm:text-xl dark:text-zinc-100"
            >
              {title}
            </h2>
            <p className="truncate text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              {subtitle}
            </p>
          </div>
        </div>

        {viewAllHref && (
          <Link
            href={viewAllHref}
            className="group flex min-h-11 shrink-0 items-center gap-1 rounded-lg px-3 text-sm font-medium text-[var(--accent-ink)] transition-colors hover:bg-[var(--accent-soft)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] motion-reduce:transition-none"
          >
            <span>সব দেখুন</span>
            <Icon
              name="ArrowRight"
              size={14}
              strokeWidth={1.75}
              className="transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none"
            />
          </Link>
        )}
      </div>

      {/* Grid: 1 col phone, 2 cols sm+ inside max-w-2xl */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
        {items.map((item) => (
          <div key={item.id} className="min-w-0">
            <ServiceCard item={item} />
          </div>
        ))}
      </div>
    </section>
  );
}
