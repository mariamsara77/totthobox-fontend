"use client";

import {
  useState,
  useRef,
  useEffect,
  useCallback,
  type FocusEvent,
  type MouseEvent as ReactMouseEvent,
} from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FileText,
  Settings,
  MessageSquare,
  LogOut,
  User as UserIcon,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useAuthModal } from "@/context/AuthModalContext";

interface ProfileMenuProps {
  variant?: "default" | "sidebar";
  collapsed?: boolean;
  onHover?: (
    e: ReactMouseEvent<HTMLElement> | FocusEvent<HTMLElement>,
    label: string,
  ) => void;
  onLeave?: () => void;
}

export default function ProfileMenu({
  variant = "default",
  collapsed = false,
  onHover,
  onLeave,
}: ProfileMenuProps) {
  const { user, loading, isLoading, logout } = useAuth();
  const { openLoginModal } = useAuthModal();
  const pathname = usePathname();
  const isAuthLoading = loading ?? isLoading;
  const isMyPostsActive = pathname?.startsWith("/settings/community") ?? false;

  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [showLoginFallback, setShowLoginFallback] = useState(false);

  const buttonRef = useRef<HTMLButtonElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [style, setStyle] = useState<React.CSSProperties>({
    position: "fixed",
    top: 0,
    left: 0,
    width: 256,
    visibility: "hidden",
    pointerEvents: "none",
  });

  const isSidebar = variant === "sidebar";

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (isAuthLoading) {
      const timer = setTimeout(() => setShowLoginFallback(true), 2500);
      return () => clearTimeout(timer);
    }
    setShowLoginFallback(false);
  }, [isAuthLoading]);

  const updatePosition = useCallback(() => {
    if (!buttonRef.current) return;

    const rect = buttonRef.current.getBoundingClientRect();
    const dropdownWidth = 256;

    if (isSidebar) {
      const leftPos = collapsed
        ? Math.min(rect.right + 10, window.innerWidth - dropdownWidth - 8)
        : Math.max(8, Math.min(rect.left, window.innerWidth - dropdownWidth - 8));
      setStyle({
        position: "fixed",
        bottom: `${Math.max(8, window.innerHeight - rect.top + 8)}px`,
        left: `${leftPos}px`,
        width: `${dropdownWidth}px`,
        zIndex: 9999,
      });
    } else {
      setStyle({
        position: "fixed",
        top: `${rect.bottom + 8}px`,
        left: `${Math.max(8, rect.right - dropdownWidth)}px`,
        width: `${dropdownWidth}px`,
        zIndex: 9999,
      });
    }
  }, [isSidebar, collapsed]);

  const toggleDropdown = () => {
    if (!isDropdownOpen) {
      updatePosition();
      setIsDropdownOpen(true);
    } else {
      setIsDropdownOpen(false);
    }
  };

  useEffect(() => {
    if (!isDropdownOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node) &&
        buttonRef.current &&
        !buttonRef.current.contains(event.target as Node)
      ) {
        setIsDropdownOpen(false);
      }
    };

    const handleScrollOrResize = () => updatePosition();

    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("scroll", handleScrollOrResize, true);
    window.addEventListener("resize", handleScrollOrResize);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("scroll", handleScrollOrResize, true);
      window.removeEventListener("resize", handleScrollOrResize);
    };
  }, [isDropdownOpen, updatePosition]);

  // ESC বন্ধ
  useEffect(() => {
    if (!isDropdownOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsDropdownOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isDropdownOpen]);

  const handleLogout = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    setIsDropdownOpen(false);

    try {
      await logout();
    } catch (error) {
      console.error("Logout failed:", error);
      window.location.href = "/";
    } finally {
      setIsLoggingOut(false);
    }
  };

  // ========== Loading ==========
  if (isAuthLoading && !showLoginFallback) {
    return isSidebar ? (
      <div
        aria-hidden="true"
        className="h-10 w-full rounded-lg bg-[var(--surface-raised)]"
      />
    ) : (
      <div className="h-10 w-10 rounded-full bg-zinc-400/20" />
    );
  }

  // ========== Not logged in ==========
  if (!user) {
    if (isSidebar) {
      return (
        <button
          type="button"
          data-sidebar-row="true"
          onClick={() => openLoginModal()}
          onMouseEnter={(e) => collapsed && onHover?.(e, "লগইন")}
          onMouseLeave={onLeave}
          onFocus={(e) => collapsed && onHover?.(e, "লগইন")}
          onBlur={onLeave}
          aria-label={collapsed ? "লগইন" : undefined}
          className={`group flex min-h-10 w-full items-center rounded-lg text-sm font-medium text-[var(--text-secondary)] transition-colors duration-150 hover:bg-[var(--surface-raised)] hover:text-[var(--text-primary)] motion-reduce:transition-none ${
            collapsed ? "justify-center px-0" : "gap-2 px-2 text-left"
          }`}
        >
          <span
            aria-hidden="true"
            className="flex size-5 shrink-0 items-center justify-center"
          >
            <UserIcon
              className="size-4 text-[var(--text-muted)] transition-colors duration-150 group-hover:text-[var(--text-primary)]"
              strokeWidth={1.5}
            />
          </span>
          {!collapsed && <span data-sidebar-text="true">লগইন</span>}
        </button>
      );
    }

    return (
      <button
        type="button"
        onClick={() => openLoginModal()}
        className="flex min-h-11 items-center gap-2 rounded-[var(--radius-lg)] border border-zinc-200 dark:border-zinc-800 bg-[var(--surface-raised)] px-4 py-2.5 text-sm font-medium transition-colors hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-900 dark:text-zinc-100 shadow-xs"
      >
        <UserIcon size={16} />
        লগইন
      </button>
    );
  }

  const displayName =
    (user.name && user.name.trim()) ||
    (user.slug && user.slug.trim()) ||
    (user.email && user.email.split("@")[0]) ||
    "User";

  const displayEmail = user.email?.trim() || "সংযুক্ত অ্যাকাউন্ট";

  const avatarSrc =
    user.avatar_url ||
    `https://ui-avatars.com/api/?name=${encodeURIComponent(
      displayName,
    )}&background=10b981&color=fff`;

  return (
    <>
      {/* Trigger */}
      <button
        ref={buttonRef}
        type="button"
        data-sidebar-row={isSidebar ? "true" : undefined}
        onClick={toggleDropdown}
        onMouseEnter={(e) => isSidebar && collapsed && onHover?.(e, displayName)}
        onMouseLeave={isSidebar ? onLeave : undefined}
        onFocus={(e) => isSidebar && collapsed && onHover?.(e, displayName)}
        onBlur={isSidebar ? onLeave : undefined}
        aria-label="প্রোফাইল মেনু"
        aria-expanded={isDropdownOpen}
        className={
          isSidebar
            ? `flex min-h-11 w-full items-center rounded-lg transition-colors duration-150 motion-reduce:transition-none ${
                collapsed
                  ? "justify-center px-0 hover:bg-[var(--surface-raised)]"
                  : "gap-2 border border-[var(--surface-hairline)] bg-[var(--surface-card)] px-2 py-1.5 text-left hover:bg-[var(--surface-raised)]"
              }`
            : "flex min-h-11 min-w-11 items-center justify-center rounded-full"
        }
      >
        <img
          src={avatarSrc}
          alt={displayName}
          referrerPolicy="no-referrer"
          className={
            isSidebar
              ? "size-6 shrink-0 rounded-full border border-[var(--surface-hairline)] object-cover"
              : "size-10 cursor-pointer rounded-full border border-zinc-400/25 object-cover hover:border-2"
          }
        />

        {isSidebar && !collapsed && (
          <div
            data-sidebar-text="true"
            className="flex min-w-0 flex-1 flex-col overflow-hidden"
          >
            <span className="truncate text-sm font-medium text-[var(--text-primary)]">
              {displayName}
            </span>
            <span className="truncate text-xs text-[var(--text-muted)]">
              {displayEmail}
            </span>
          </div>
        )}
      </button>

      {/*
        ✅ শুধু খোলা থাকলে portal মাউন্ট — বন্ধ থাকলে DOM-এ কিছু নেই,
        তাই পেজের নিচে ফাঁকা সেকশন তৈরি হবে না
      */}
      {mounted &&
        isDropdownOpen &&
        createPortal(
          <div
            ref={dropdownRef}
            style={style}
            className="z-9999 origin-top-right animate-in fade-in zoom-in-95 duration-150"
            role="menu"
          >
            <div
              className="surface-glass overflow-hidden rounded-xl border border-[var(--surface-border)] shadow-lg"
            >
              {/* Header */}
              <div className="flex items-center gap-3 px-4 py-3">
                <img
                  src={avatarSrc}
                  alt={displayName}
                  referrerPolicy="no-referrer"
                  className="h-12 w-12 rounded-xl object-cover"
                />
                <div className="flex min-w-0 flex-col overflow-hidden">
                  <span className="truncate text-sm font-semibold text-zinc-900 dark:text-white">
                    {displayName}
                  </span>
                  <span className="truncate text-xs text-zinc-500 dark:text-zinc-400">
                    {displayEmail}
                  </span>
                </div>
              </div>

              <div className="h-px bg-zinc-400/25" />

              <div className="space-y-1 p-2">
                <Link
                  href="/settings/community"
                  className={`flex min-h-10 items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    isMyPostsActive
                      ? "bg-[var(--accent-soft)] text-[var(--accent-ink)]"
                      : "text-[var(--text-secondary)] hover:bg-[var(--surface-raised)] hover:text-[var(--text-primary)]"
                  }`}
                  onClick={() => setIsDropdownOpen(false)}
                  role="menuitem"
                >
                  <FileText
                    className={`size-4 ${isMyPostsActive ? "text-[var(--accent-ink)]" : "text-[var(--text-muted)]"}`}
                    strokeWidth={1.5}
                  />
                  {isSidebar ? "আমার পোস্টসমূহ" : "My Posts"}
                </Link>

                <Link
                  href="/settings/profile"
                  className="flex min-h-10 items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-raised)] hover:text-[var(--text-primary)]"
                  onClick={() => setIsDropdownOpen(false)}
                  role="menuitem"
                >
                  <Settings className="size-4 text-[var(--text-muted)]" strokeWidth={1.5} />
                  {isSidebar ? "সেটিংস" : "Settings"}
                </Link>

                <Link
                  href={`/messages/${user.slug || user.id}`}
                  className="flex min-h-10 items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-raised)] hover:text-[var(--text-primary)]"
                  onClick={() => setIsDropdownOpen(false)}
                  role="menuitem"
                >
                  <MessageSquare className="size-4 text-[var(--text-muted)]" strokeWidth={1.5} />
                  {isSidebar ? "মেসেজ" : "Messages"}
                </Link>
              </div>

              <div className="h-px bg-[var(--surface-hairline)]" />

              <div className="p-2">
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={isLoggingOut}
                  className="flex min-h-10 w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-[var(--status-danger)] transition-colors hover:bg-[var(--status-danger-soft)] disabled:opacity-50"
                  role="menuitem"
                >
                  <LogOut className="size-4" strokeWidth={1.5} />
                  {isLoggingOut ? "লগআউট হচ্ছে..." : isSidebar ? "লগআউট" : "Log Out"}
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
