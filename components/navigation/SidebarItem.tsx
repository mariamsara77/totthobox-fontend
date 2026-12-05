"use client";

import type { ComponentType, FocusEvent, MouseEvent } from "react";
import Link from "next/link";
import Icon from "@/components/ui/Icon";

export interface SidebarItemProps {
  href: string;
  label: string;
  icon?: ComponentType<{ className?: string; strokeWidth?: number }>;
  iconName?: string;
  isActive: boolean;
  badge?: string | number;
  collapsed?: boolean;
  onHover?: (
    e: MouseEvent<HTMLElement> | FocusEvent<HTMLElement>,
    label: string,
  ) => void;
  onLeave?: () => void;
}

/**
 * Single aligned navigation row for both expanded and rail sidebar modes.
 * Keeps a fixed 20px icon column and 16px Lucide stroke-1.5 geometry.
 */
export function SidebarItem({
  href,
  label,
  icon: LucideIcon,
  iconName,
  isActive,
  badge,
  collapsed = false,
  onHover,
  onLeave,
}: SidebarItemProps) {
  return (
    <Link
      href={href}
      data-sidebar-row="true"
      aria-label={collapsed ? label : undefined}
      aria-current={isActive ? "page" : undefined}
      onMouseEnter={(e) => onHover?.(e, label)}
      onMouseLeave={onLeave}
      onFocus={(e) => onHover?.(e, label)}
      onBlur={onLeave}
      className={`group flex min-h-9 w-full items-center rounded-lg text-sm font-medium transition-colors duration-150 motion-reduce:transition-none ${
        collapsed ? "justify-center px-0 min-h-10" : "gap-2 px-2"
      } ${
        isActive
          ? "bg-[var(--accent-soft)] text-[var(--accent-ink)] shadow-[inset_0_0_0_1px_var(--accent-soft-border)]"
          : "text-[var(--text-secondary)] hover:bg-[var(--surface-raised)] hover:text-[var(--text-primary)]"
      }`}
    >
      <span
        aria-hidden="true"
        className="flex size-5 shrink-0 items-center justify-center"
      >
        {LucideIcon ? (
          <LucideIcon
            strokeWidth={1.5}
            className={`size-4 transition-colors duration-150 ${
              isActive
                ? "text-[var(--accent-ink)]"
                : "text-[var(--text-muted)] group-hover:text-[var(--text-primary)]"
            }`}
          />
        ) : iconName ? (
          <Icon
            name={iconName}
            size={16}
            strokeWidth={1.5}
            className={`transition-colors duration-150 ${
              isActive
                ? "text-[var(--accent-ink)]"
                : "text-[var(--text-muted)] group-hover:text-[var(--text-primary)]"
            }`}
          />
        ) : null}
      </span>

      {!collapsed && (
        <span data-sidebar-text="true" className="min-w-0 flex-1 truncate text-left">
          {label}
        </span>
      )}

      {!collapsed && badge !== undefined && (
        <span
          data-sidebar-text="true"
          className={`ml-auto shrink-0 rounded px-1.5 py-0.5 font-mono text-xs tabular-nums ${
            isActive
              ? "bg-[var(--surface-card)] text-[var(--accent-ink)]"
              : "bg-[var(--surface-raised)] text-[var(--text-muted)]"
          }`}
        >
          {badge}
        </span>
      )}
    </Link>
  );
}
