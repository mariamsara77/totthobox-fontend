"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import {
  ChevronDown,
  ChevronRight,
  ChevronUp,
  FileText,
  Layers,
  Lock,
  LogOut,
  MessageSquare,
  Search,
  SlidersHorizontal,
  Trash2,
  User as UserIcon,
  X,
} from "lucide-react";
import BrandIcon from "@/components/BrandIcon";
import SidebarThemeControl from "@/components/navigation/SidebarThemeControl";
import Icon from "@/components/ui/Icon";
import { type NavItem } from "@/config/navigation";
import {
  fetchSidebarContactCategories,
  formatBanglaCount,
  getOrganizedSidebarSections,
  isRegistryItemActive,
} from "@/components/navigation/sidebar-utils";
import { useMobileNav } from "@/context/MobileNavContext";
import { useSearchModal } from "@/context/SearchModalContext";
import { useSettingsModal } from "@/context/SettingsModalContext";
import { useAuth } from "@/context/AuthContext";
import { useAuthModal } from "@/context/AuthModalContext";

const POLICY_LINKS = [
  { href: "/about-us", label: "আমাদের সম্পর্কে" },
  { href: "/contact-us", label: "যোগাযোগ" },
  { href: "/privacy-policy", label: "গোপনীয়তা নীতি" },
  { href: "/terms-of-service", label: "ব্যবহারের শর্তাবলী" },
  { href: "/disclaimer", label: "দায়মুক্তি" },
];

function DrawerItemList({
  panelId,
  items,
  pathname,
  onNavigate,
}: {
  panelId: string;
  items: NavItem[];
  pathname: string;
  onNavigate: () => void;
}) {
  const hasQueryItems = items.some((item) => item.href.includes("?"));

  if (!hasQueryItems) {
    return (
      <DrawerItemListView
        panelId={panelId}
        items={items}
        pathname={pathname}
        searchParams={null}
        onNavigate={onNavigate}
      />
    );
  }

  return (
    <Suspense
      fallback={
        <DrawerItemListView
          panelId={panelId}
          items={items}
          pathname={pathname}
          searchParams={null}
          onNavigate={onNavigate}
        />
      }
    >
      <DrawerItemListWithParams
        panelId={panelId}
        items={items}
        pathname={pathname}
        onNavigate={onNavigate}
      />
    </Suspense>
  );
}

function DrawerItemListWithParams({
  panelId,
  items,
  pathname,
  onNavigate,
}: {
  panelId: string;
  items: NavItem[];
  pathname: string;
  onNavigate: () => void;
}) {
  const searchParams = useSearchParams();
  return (
    <DrawerItemListView
      panelId={panelId}
      items={items}
      pathname={pathname}
      searchParams={searchParams}
      onNavigate={onNavigate}
    />
  );
}

function DrawerItemListView({
  panelId,
  items,
  pathname,
  searchParams,
  onNavigate,
}: {
  panelId: string;
  items: NavItem[];
  pathname: string;
  searchParams: URLSearchParams | null;
  onNavigate: () => void;
}) {
  return (
    <ul
      id={panelId}
      className="space-y-0.5 border-t border-[var(--surface-hairline)] p-1.5"
    >
      {items.map((item) => {
        const active = isRegistryItemActive(item, pathname, searchParams);
        return (
          <li key={item.id}>
            <Link
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={`flex min-h-11 items-center gap-2 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors duration-150 motion-reduce:transition-none ${
                active
                  ? "bg-[var(--accent-soft)] text-[var(--accent-ink)] shadow-[inset_0_0_0_1px_var(--accent-soft-border)]"
                  : "text-[var(--text-secondary)] hover:bg-[var(--surface-raised)] hover:text-[var(--text-primary)]"
              }`}
            >
              <span
                aria-hidden="true"
                className="flex size-5 shrink-0 items-center justify-center"
              >
                <Icon
                  name={item.icon}
                  size={16}
                  strokeWidth={1.5}
                  className={
                    active
                      ? "text-[var(--accent-ink)]"
                      : "text-[var(--text-muted)]"
                  }
                />
              </span>
              <span className="min-w-0 flex-1 truncate">{item.label}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export default function MobileNavDrawer() {
  const pathname = usePathname();
  const { isDrawerOpen, closeDrawer } = useMobileNav();
  const { openSearchModal } = useSearchModal();
  const { openSettingsModal } = useSettingsModal();
  const { user, isLoggedIn, logout } = useAuth();
  const { openLoginModal } = useAuthModal();
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const [dynamicContactItems, setDynamicContactItems] = useState<
    NavItem[] | null
  >(null);

  useEffect(() => {
    if (!isDrawerOpen || dynamicContactItems !== null) return;
    let active = true;

    fetchSidebarContactCategories()
      .then((cats) => {
        if (!active || cats.length === 0) return;
        const mapped: NavItem[] = cats.map((cat) => ({
          id: `emg-dyn-${cat.slug}`,
          label: String(cat.name),
          description: `${cat.name} জরুরি যোগাযোগ নম্বর`,
          href: `/contact/${cat.slug}`,
          icon: cat.slug === "police" ? "PhoneCall" : "Phone",
          category: "emergency",
          enabled: true,
          indexable: true,
          adsEnabled: true,
        }));
        setDynamicContactItems(mapped);
      })
      .catch(() => undefined);

    return () => {
      active = false;
    };
  }, [isDrawerOpen, dynamicContactItems]);

  const sections = useMemo(
    () =>
      getOrganizedSidebarSections()
        .map((section) => ({
          ...section,
          categories: section.categories
            .map((cat) => ({
              ...cat,
              items:
                cat.id === "emergency" && dynamicContactItems
                  ? dynamicContactItems
                  : cat.items.filter((item) => item.enabled),
            }))
            .filter((cat) => cat.items.length > 0),
        }))
        .filter((section) => section.categories.length > 0),
    [dynamicContactItems],
  );

  const activeCategoryId = useMemo(() => {
    const match = sections
      .flatMap((section) => section.categories)
      .find((cat) =>
        cat.items.some((item) => isRegistryItemActive(item, pathname)),
      );
    return match?.id ?? "tools";
  }, [sections, pathname]);

  const [expandedCat, setExpandedCat] = useState<string | null>(
    activeCategoryId,
  );

  const [prevOpen, setPrevOpen] = useState(false);
  if (isDrawerOpen !== prevOpen) {
    setPrevOpen(isDrawerOpen);
    if (isDrawerOpen) {
      setExpandedCat(activeCategoryId);
    } else {
      setIsProfileMenuOpen(false);
    }
  }

  useEffect(() => {
    if (!isDrawerOpen) return;
    const raf = requestAnimationFrame(() => {
      closeButtonRef.current?.focus();
    });
    return () => cancelAnimationFrame(raf);
  }, [isDrawerOpen]);

  useEffect(() => {
    if (!isDrawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (isProfileMenuOpen) {
          setIsProfileMenuOpen(false);
        } else {
          closeDrawer();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isDrawerOpen, isProfileMenuOpen, closeDrawer]);

  const handleLogout = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    setIsProfileMenuOpen(false);
    closeDrawer();

    try {
      await logout();
    } catch (error) {
      console.error("Logout failed:", error);
      window.location.href = "/";
    } finally {
      setIsLoggingOut(false);
    }
  };

  if (!isDrawerOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="পূর্ণ নেভিগেশন ও থিম মেনু"
      className="fixed inset-0 z-[80] flex md:hidden"
    >
      {/* Backdrop */}
      <button
        type="button"
        aria-label="মেনু বন্ধ করুন"
        onClick={closeDrawer}
        className="tb-backdrop-enter fixed inset-0 bg-black/45 backdrop-blur-[2px] motion-reduce:animate-none"
      />

      {/* Slide-over drawer */}
      <aside className="tb-drawer-enter pwa-safe-top pb-safe surface-glass relative z-10 flex h-dvh w-[86vw] max-w-xs flex-col shadow-xl motion-reduce:animate-none sm:max-w-sm">
        {/* Header */}
        <div className="flex h-14 shrink-0 items-center justify-between border-b border-[var(--surface-hairline)] px-4">
          <Link
            href="/"
            onClick={closeDrawer}
            className="flex min-h-11 items-center gap-2 text-base font-semibold text-[var(--text-primary)]"
          >
            <BrandIcon className="size-5 shrink-0" />
            <span>Totthobox</span>
          </Link>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={closeDrawer}
            aria-label="মেনু বন্ধ করুন"
            className="flex min-h-11 min-w-11 items-center justify-center rounded-lg text-[var(--text-muted)] transition-colors hover:bg-[var(--surface-raised)] hover:text-[var(--text-primary)] motion-reduce:transition-none"
          >
            <X className="size-5" strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 space-y-5 overflow-y-auto overscroll-contain px-3 py-4">
          {/* Quick Search */}
          <button
            type="button"
            onClick={() => {
              closeDrawer();
              openSearchModal();
            }}
            className="flex min-h-11 w-full items-center gap-2.5 rounded-lg border border-[var(--surface-hairline)] bg-[var(--surface-card)] px-3 text-left text-sm text-[var(--text-secondary)] shadow-[var(--shadow-xs)] transition-colors hover:border-[var(--surface-border)] hover:text-[var(--text-primary)] motion-reduce:transition-none"
          >
            <Search
              className="size-4 shrink-0 text-[var(--text-muted)]"
              strokeWidth={1.5}
              aria-hidden="true"
            />
            <span className="truncate">টুল বা তথ্য খুঁজুন</span>
          </button>

          {/* Organized Sections */}
          <nav aria-label="বিভাগ ও সেবাসমূহ" className="space-y-4">
            {sections.map((section) => {
              const headingId = `drawer-section-${section.id}`;
              return (
                <section
                  key={section.id}
                  aria-labelledby={headingId}
                  className="space-y-1.5"
                >
                  <div
                    id={headingId}
                    className="px-1 text-xs font-medium text-[var(--text-muted)]"
                  >
                    {section.title}
                  </div>

                  <div className="space-y-1.5">
                    {section.categories.map((cat) => {
                      const isOpen = expandedCat === cat.id;
                      const panelId = `drawer-panel-${cat.id}`;
                      return (
                        <div
                          key={cat.id}
                          className="overflow-hidden rounded-xl border border-[var(--surface-hairline)] bg-[var(--surface-card)]"
                        >
                          <button
                            type="button"
                            aria-expanded={isOpen}
                            aria-controls={panelId}
                            onClick={() =>
                              setExpandedCat(isOpen ? null : cat.id)
                            }
                            className="flex min-h-11 w-full items-center justify-between gap-2 px-3 py-2 text-left text-sm font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--surface-raised)] motion-reduce:transition-none"
                          >
                            <span className="flex min-w-0 items-center gap-2">
                              <span
                                aria-hidden="true"
                                className="flex size-5 shrink-0 items-center justify-center"
                              >
                                <Icon
                                  name={cat.icon}
                                  size={16}
                                  strokeWidth={1.5}
                                  className="text-[var(--text-muted)]"
                                />
                              </span>
                              <span className="truncate">{cat.shortTitle}</span>
                            </span>

                            <span className="flex shrink-0 items-center gap-1.5">
                              <span className="font-mono text-xs tabular-nums text-[var(--text-muted)]">
                                {formatBanglaCount(cat.items.length)}
                              </span>
                              {isOpen ? (
                                <ChevronDown
                                  className="size-4 text-[var(--text-muted)]"
                                  strokeWidth={1.5}
                                  aria-hidden="true"
                                />
                              ) : (
                                <ChevronRight
                                  className="size-4 text-[var(--text-muted)]"
                                  strokeWidth={1.5}
                                  aria-hidden="true"
                                />
                              )}
                            </span>
                          </button>

                          {isOpen && (
                            <DrawerItemList
                              panelId={panelId}
                              items={cat.items}
                              pathname={pathname}
                              onNavigate={closeDrawer}
                            />
                          )}
                        </div>
                      );
                    })}
                  </div>
                </section>
              );
            })}

            {/* Utility shortcuts */}
            <div className="space-y-1.5 border-t border-[var(--surface-hairline)] pt-3">
              <Link
                href="/ai/chat"
                onClick={closeDrawer}
                aria-current={pathname.startsWith("/ai") ? "page" : undefined}
                className={`flex min-h-11 items-center gap-2 rounded-xl border px-3 py-2 text-sm font-medium transition-colors duration-150 motion-reduce:transition-none ${
                  pathname.startsWith("/ai")
                    ? "border-[var(--accent-soft-border)] bg-[var(--accent-soft)] text-[var(--accent-ink)]"
                    : "border-[var(--surface-hairline)] bg-[var(--surface-card)] text-[var(--text-primary)] hover:bg-[var(--surface-raised)]"
                }`}
              >
                <span
                  aria-hidden="true"
                  className="flex size-5 shrink-0 items-center justify-center"
                >
                  <MessageSquare
                    className={`size-4 ${
                      pathname.startsWith("/ai")
                        ? "text-[var(--accent-ink)]"
                        : "text-[var(--text-muted)]"
                    }`}
                    strokeWidth={1.5}
                  />
                </span>
                <span>Totthobox AI</span>
              </Link>

              <Link
                href="/services"
                onClick={closeDrawer}
                aria-current={pathname === "/services" ? "page" : undefined}
                className={`flex min-h-11 items-center gap-2 rounded-xl border px-3 py-2 text-sm font-medium transition-colors duration-150 motion-reduce:transition-none ${
                  pathname === "/services"
                    ? "border-[var(--accent-soft-border)] bg-[var(--accent-soft)] text-[var(--accent-ink)]"
                    : "border-[var(--surface-hairline)] bg-[var(--surface-card)] text-[var(--text-secondary)] hover:bg-[var(--surface-raised)] hover:text-[var(--text-primary)]"
                }`}
              >
                <span
                  aria-hidden="true"
                  className="flex size-5 shrink-0 items-center justify-center"
                >
                  <Layers
                    className={`size-4 ${
                      pathname === "/services"
                        ? "text-[var(--accent-ink)]"
                        : "text-[var(--text-muted)]"
                    }`}
                    strokeWidth={1.5}
                  />
                </span>
                <span>সকল সেবার তালিকা</span>
              </Link>
            </div>
          </nav>

          {/* Policy Links */}
          <div className="border-t border-[var(--surface-hairline)] pt-2">
            <div className="flex flex-wrap gap-x-3 gap-y-1">
              {POLICY_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={closeDrawer}
                  className="inline-flex min-h-10 items-center text-xs text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Sticky Bottom Footer: Profile Menu, Theme & Account */}
        <div className="shrink-0 space-y-2 border-t border-[var(--surface-hairline)] bg-[var(--surface-sunken)] p-3">
          {isLoggedIn && user && isProfileMenuOpen && (
            <div
              id="mobile-profile-menu"
              role="menu"
              aria-label="প্রোফাইল ও সেটিংস মেনু"
              className="overflow-hidden rounded-xl border border-[var(--surface-hairline)] bg-[var(--surface-card)] shadow-sm"
            >
              <div className="flex items-center gap-3 px-3 py-2.5">
                <img
                  src={
                    user.avatar_url ||
                    `https://ui-avatars.com/api/?name=${encodeURIComponent(
                      user.name?.trim() ||
                        user.slug?.trim() ||
                        user.email?.split("@")[0] ||
                        "User",
                    )}&background=10b981&color=fff`
                  }
                  alt={user.name || "প্রোফাইল"}
                  referrerPolicy="no-referrer"
                  className="size-9 shrink-0 rounded-lg border border-[var(--surface-hairline)] object-cover"
                />
                <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
                  <span className="truncate text-sm font-medium text-[var(--text-primary)]">
                    {user.name?.trim() ||
                      user.slug?.trim() ||
                      user.email?.split("@")[0] ||
                      "User"}
                  </span>
                  <span className="truncate text-xs text-[var(--text-muted)]">
                    {user.email?.trim() || "সংযুক্ত অ্যাকাউন্ট"}
                  </span>
                </div>
              </div>

              <div className="h-px bg-[var(--surface-hairline)]" />

              <div className="space-y-0.5 p-1.5">
                {[
                  {
                    href: "/settings/profile",
                    label: "প্রোফাইল",
                    Icon: UserIcon,
                    isActive: pathname === "/settings/profile",
                  },
                  {
                    href: "/settings/community",
                    label: "আমার পোস্টসমূহ",
                    Icon: FileText,
                    isActive: pathname.startsWith("/settings/community"),
                  },
                  {
                    href: "/settings/password",
                    label: "পাসওয়ার্ড",
                    Icon: Lock,
                    isActive: pathname === "/settings/password",
                  },
                  {
                    href: `/messages/${user.slug || user.id}`,
                    label: "মেসেজ",
                    Icon: MessageSquare,
                    isActive: pathname.startsWith("/messages"),
                  },
                  {
                    href: "/settings/delete-account",
                    label: "অ্যাকাউন্ট মুছুন",
                    Icon: Trash2,
                    isActive: pathname === "/settings/delete-account",
                  },
                ].map(({ href, label, Icon: ItemIcon, isActive }) => (
                  <Link
                    key={href}
                    href={href}
                    role="menuitem"
                    aria-current={isActive ? "page" : undefined}
                    onClick={() => {
                      setIsProfileMenuOpen(false);
                      closeDrawer();
                    }}
                    className={`flex min-h-10 items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors duration-150 motion-reduce:transition-none ${
                      isActive
                        ? "bg-[var(--accent-soft)] text-[var(--accent-ink)]"
                        : "text-[var(--text-secondary)] hover:bg-[var(--surface-raised)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="flex size-5 shrink-0 items-center justify-center"
                    >
                      <ItemIcon
                        className={`size-4 ${
                          isActive
                            ? "text-[var(--accent-ink)]"
                            : "text-[var(--text-muted)]"
                        }`}
                        strokeWidth={1.5}
                      />
                    </span>
                    <span className="truncate">{label}</span>
                  </Link>
                ))}
              </div>

              <div className="h-px bg-[var(--surface-hairline)]" />

              <div className="p-1.5">
                <button
                  type="button"
                  role="menuitem"
                  onClick={handleLogout}
                  disabled={isLoggingOut}
                  className="flex min-h-10 w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium text-[var(--status-danger)] transition-colors duration-150 hover:bg-[var(--status-danger-soft)] disabled:opacity-50 motion-reduce:transition-none"
                >
                  <span
                    aria-hidden="true"
                    className="flex size-5 shrink-0 items-center justify-center"
                  >
                    <LogOut className="size-4" strokeWidth={1.5} />
                  </span>
                  <span>{isLoggingOut ? "লগআউট হচ্ছে..." : "লগআউট"}</span>
                </button>
              </div>
            </div>
          )}

          <SidebarThemeControl
            touchFriendly
            showSettingsButton={false}
            onOpenSettings={() => {
              closeDrawer();
              openSettingsModal();
            }}
          />

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                closeDrawer();
                openSettingsModal();
              }}
              className="flex min-h-11 items-center justify-center gap-2 rounded-lg border border-[var(--surface-hairline)] bg-[var(--surface-card)] px-3 text-xs font-medium text-[var(--text-secondary)] transition-colors duration-150 hover:bg-[var(--surface-raised)] hover:text-[var(--text-primary)] motion-reduce:transition-none"
            >
              <SlidersHorizontal
                className="size-4 text-[var(--text-muted)]"
                strokeWidth={1.5}
                aria-hidden="true"
              />
              <span className="truncate">থিম ও ভাষা</span>
            </button>

            {isLoggedIn && user ? (
              <button
                type="button"
                aria-expanded={isProfileMenuOpen}
                aria-haspopup="menu"
                aria-controls="mobile-profile-menu"
                onClick={() => setIsProfileMenuOpen((prev) => !prev)}
                className={`flex min-h-11 items-center justify-between gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors duration-150 motion-reduce:transition-none ${
                  isProfileMenuOpen
                    ? "border-[var(--accent-soft-border)] bg-[var(--accent-soft)] text-[var(--accent-ink)]"
                    : "border-[var(--surface-hairline)] bg-[var(--surface-card)] text-[var(--text-primary)] hover:bg-[var(--surface-raised)]"
                }`}
              >
                <span className="flex min-w-0 items-center gap-1.5">
                  {user.avatar_url ? (
                    <img
                      src={user.avatar_url}
                      alt=""
                      aria-hidden="true"
                      referrerPolicy="no-referrer"
                      className="size-5 shrink-0 rounded-full border border-[var(--surface-hairline)] object-cover"
                    />
                  ) : (
                    <UserIcon
                      className={`size-4 shrink-0 ${
                        isProfileMenuOpen
                          ? "text-[var(--accent-ink)]"
                          : "text-[var(--text-muted)]"
                      }`}
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                  )}
                  <span className="truncate">{user.name || "প্রোফাইল"}</span>
                </span>
                <ChevronUp
                  className={`size-3.5 shrink-0 transition-transform duration-150 motion-reduce:transition-none ${
                    isProfileMenuOpen
                      ? "rotate-180 text-[var(--accent-ink)]"
                      : "text-[var(--text-muted)]"
                  }`}
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  closeDrawer();
                  openLoginModal();
                }}
                className="flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[var(--accent-primary)] px-3 text-xs font-medium text-[var(--accent-foreground)] transition-colors duration-150 hover:bg-[var(--accent-hover)] motion-reduce:transition-none"
              >
                <UserIcon
                  className="size-4"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
                <span>লগইন</span>
              </button>
            )}
          </div>
        </div>
      </aside>
    </div>
  );
}
