import { ShieldAlert } from "lucide-react";

interface ToolSafetyNoticeProps {
  title: string;
  children: React.ReactNode;
}

export default function ToolSafetyNotice({
  title,
  children,
}: ToolSafetyNoticeProps) {
  return (
    <aside
      aria-label={title}
      className="mx-auto w-full max-w-2xl rounded-2xl border border-amber-200 bg-amber-50/70 p-4 text-sm leading-relaxed text-amber-950 dark:border-amber-800/60 dark:bg-amber-950/30 dark:text-amber-100"
    >
      <div className="flex items-start gap-2.5">
        <ShieldAlert
          className="mt-0.5 size-4 shrink-0 text-amber-700 dark:text-amber-300"
          aria-hidden="true"
        />
        <div className="space-y-1">
          <p className="font-semibold">{title}</p>
          <div className="text-xs leading-6 text-amber-900/90 dark:text-amber-100/90">
            {children}
          </div>
        </div>
      </div>
    </aside>
  );
}
