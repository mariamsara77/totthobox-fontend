"use client";

import type { FocusEvent, MouseEvent } from "react";
import { Monitor, Moon, SlidersHorizontal, Sun } from "lucide-react";
import { useAppearance } from "@/context/AppearanceContext";
import { THEME_MODE_OPTIONS, type ThemeMode } from "@/lib/appearance";

const MODE_ICONS: Record<ThemeMode, typeof Sun> = {
  light: Sun,
  dark: Moon,
  system: Monitor,
};

const MODE_ORDER: ThemeMode[] = ["light", "dark", "system"];

interface SidebarThemeControlProps {
  collapsed?: boolean;
  touchFriendly?: boolean;
  showSettingsButton?: boolean;
  onOpenSettings: () => void;
  onHover?: (
    e: MouseEvent<HTMLElement> | FocusEvent<HTMLElement>,
    label: string,
  ) => void;
  onLeave?: () => void;
}

/**
 * Sticky sidebar footer control for switching Light / Dark / System mode
 * and opening the full Appearance Settings dialog across expanded, rail, and drawer views.
 */
export default function SidebarThemeControl({
  collapsed = false,
  touchFriendly = false,
  showSettingsButton = true,
  onOpenSettings,
  onHover,
  onLeave,
}: SidebarThemeControlProps) {
  const { mode, mounted, setMode } = useAppearance();
  const minBtnH = touchFriendly ? "min-h-11" : "min-h-10";

  const activeOption =
    THEME_MODE_OPTIONS.find((item) => item.id === mode) ??
    THEME_MODE_OPTIONS[0];
  const ActiveIcon = MODE_ICONS[mode];

  const handleCycleMode = () => {
    const idx = MODE_ORDER.indexOf(mode);
    const next = MODE_ORDER[(idx + 1) % MODE_ORDER.length];
    setMode(next);
  };

  if (collapsed) {
    return (
      <div className="space-y-1">
        <button
          type="button"
          onClick={handleCycleMode}
          onMouseEnter={(e) =>
            onHover?.(e, `থিম: ${activeOption.label} (বদলান)`)
          }
          onMouseLeave={onLeave}
          onFocus={(e) => onHover?.(e, `থিম: ${activeOption.label} (বদলান)`)}
          onBlur={onLeave}
          aria-label={`থিম মোড পরিবর্তন করুন (বর্তমান: ${activeOption.label})`}
          className="group flex min-h-10 w-full items-center justify-center rounded-lg text-[var(--text-secondary)] transition-colors duration-150 hover:bg-[var(--surface-raised)] hover:text-[var(--text-primary)] motion-reduce:transition-none"
        >
          <span
            aria-hidden="true"
            className="flex size-5 shrink-0 items-center justify-center"
          >
            {mounted ? (
              <ActiveIcon className="size-4" strokeWidth={1.5} />
            ) : (
              <Sun className="size-4 opacity-50" strokeWidth={1.5} />
            )}
          </span>
        </button>

        {showSettingsButton && (
          <button
            type="button"
            onClick={onOpenSettings}
            onMouseEnter={(e) => onHover?.(e, "থিম ও সেটিংস")}
            onMouseLeave={onLeave}
            onFocus={(e) => onHover?.(e, "থিম ও সেটিংস")}
            onBlur={onLeave}
            aria-label="থিম ও অ্যাপিয়ারেন্স সেটিংস খুলুন"
            className="group flex min-h-10 w-full items-center justify-center rounded-lg text-[var(--text-secondary)] transition-colors duration-150 hover:bg-[var(--surface-raised)] hover:text-[var(--text-primary)] motion-reduce:transition-none"
          >
            <span
              aria-hidden="true"
              className="flex size-5 shrink-0 items-center justify-center"
            >
              <SlidersHorizontal className="size-4" strokeWidth={1.5} />
            </span>
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-1.5">
      {/* {mounted ? (
        <div
          role="radiogroup"
          aria-label="থিম মোড নির্বাচন"
          className="grid grid-cols-3 gap-1 rounded-lg border border-[var(--surface-hairline)] bg-[var(--surface-raised)] p-1"
        >
          {THEME_MODE_OPTIONS.map((option) => {
            const ModeIcon = MODE_ICONS[option.id];
            const isActive = mode === option.id;
            return (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={isActive}
                onClick={() => setMode(option.id)}
                className={`flex ${minBtnH} items-center justify-center gap-1.5 rounded-md px-2 text-xs font-medium transition-colors duration-150 motion-reduce:transition-none ${
                  isActive
                    ? "border border-[var(--surface-hairline)] bg-[var(--surface-card)] text-[var(--text-primary)] shadow-[var(--shadow-xs)]"
                    : "border border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                <ModeIcon
                  className={`size-3.5 shrink-0 ${
                    isActive
                      ? "text-[var(--accent-ink)]"
                      : "text-[var(--text-muted)]"
                  }`}
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
                <span className="truncate">{option.label}</span>
              </button>
            );
          })}
        </div>
      ) : (
        <div
          aria-hidden="true"
          className={`w-full rounded-lg border border-[var(--surface-hairline)] bg-[var(--surface-raised)] ${
            touchFriendly ? "h-11" : "h-10"
          }`}
        />
      )} */}

      {showSettingsButton && (
        <button
          type="button"
          data-sidebar-row="true"
          onClick={onOpenSettings}
          className={`group flex ${minBtnH} w-full items-center gap-2 rounded-lg px-2 text-sm font-medium text-[var(--text-secondary)] transition-colors duration-150 hover:bg-[var(--surface-raised)] hover:text-[var(--text-primary)] motion-reduce:transition-none`}
        >
          <span
            aria-hidden="true"
            className="flex size-5 shrink-0 items-center justify-center"
          >
            <SlidersHorizontal
              className="size-4 text-[var(--text-muted)] transition-colors duration-150 group-hover:text-[var(--text-primary)]"
              strokeWidth={1.5}
            />
          </span>
          <span
            data-sidebar-text="true"
            className="min-w-0 flex-1 truncate text-left"
          >
            অ্যাপিয়ারেন্স ও থিম
          </span>
        </button>
      )}
    </div>
  );
}
