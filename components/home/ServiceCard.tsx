import Link from "next/link";
import Icon from "@/components/ui/Icon";
import type { NavItem } from "@/config/navigation";

interface ServiceCardProps {
  item: NavItem;
  tone?: "default" | "trending";
}

/**
 * Editorial utility tile with crisp 1px border and accent hover indicator.
 */
export default function ServiceCard({
  item,
  tone = "default",
}: ServiceCardProps) {
  const iconTone =
    tone === "trending"
      ? "bg-[var(--accent-soft)] text-[var(--accent-ink)]"
      : "bg-zinc-400/15 text-zinc-800 dark:text-zinc-100";

  return (
    <Link
      href={item.href}
      className="group flex min-h-14 items-center gap-3.5 rounded-[var(--radius-lg)] border border-[var(--surface-border)] bg-zinc-400/10 p-3.5 transition-colors hover:bg-zinc-400/15 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] motion-reduce:transition-none"
    >
      <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-primary)] text-[var(--accent-foreground)] transition-colors sm:size-12 sm:rounded-2xl">
        <Icon name={item.icon} size={20} strokeWidth={2} />
      </span>

      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
          <span className="line-clamp-2 text-sm font-medium leading-snug text-zinc-900 dark:text-zinc-100">
            {item.label}
          </span>
          {item.badge && (
            <span className="shrink-0 rounded-md border border-[var(--surface-border)] bg-zinc-400/15 px-1.5 py-0.5 text-2xs font-medium leading-none text-zinc-700 dark:text-zinc-200">
              {item.badge}
            </span>
          )}
        </span>
        {item.description && (
          <span className="mt-0.5 hidden text-xs leading-relaxed text-zinc-600 sm:line-clamp-2 dark:text-zinc-400">
            {item.description}
          </span>
        )}
      </span>
    </Link>
  );
}
