import Link from "next/link";

export interface RelatedLinkItem {
  label: string;
  href: string;
}

interface RelatedLinksSectionProps {
  title?: string;
  links: RelatedLinkItem[];
}

export default function RelatedLinksSection({
  title = "সম্পর্কিত তথ্য",
  links,
}: RelatedLinksSectionProps) {
  if (!links.length) return null;

  return (
    <section
      aria-label={title}
      className="rounded-2xl border border-zinc-200/80 bg-zinc-400/10 p-4 space-y-3 dark:border-zinc-800/80"
    >
      <h2 className="text-base font-bold text-zinc-900 dark:text-zinc-100">
        {title}
      </h2>
      <div className="flex flex-wrap gap-2 text-xs sm:text-sm">
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="rounded-lg border border-zinc-200 px-3 py-1.5 text-zinc-800 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            {link.label}
          </Link>
        ))}
      </div>
    </section>
  );
}
