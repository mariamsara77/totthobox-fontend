"use client";

import {
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type FocusEvent,
  type MouseEvent,
} from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ChevronDown,
  ChevronRight,
  FileText,
  Layers,
  LayoutGrid,
  Lock,
  MessageSquare,
  PanelLeft,
  PanelLeftClose,
  Phone,
  PhoneCall,
  Trash2,
  User,
} from "lucide-react";
import BrandIcon from "@/components/BrandIcon";
import SearchTrigger from "@/components/search/SearchTrigger";
import SidebarThemeControl from "@/components/navigation/SidebarThemeControl";
import { SidebarItem } from "@/components/navigation/SidebarItem";
import ProfileMenu from "./ProfileMenu";
import { useSettingsModal } from "@/context/SettingsModalContext";
import { useSidebar } from "@/context/SidebarContext";
import { getNavCategory, type NavCategory } from "@/config/navigation";
import {
  PRIMARY_CONVERTER_IDS,
  fetchSidebarContactCategories,
  fetchSidebarSignCategories,
  formatBanglaCount,
  getActiveModuleTitle,
  getCategorySidebarHref,
  getOrganizedSidebarSections,
  getSignCategoryIconName,
  isCategoryActive,
  isRegistryItemActive,
  resolveActiveModule,
  type DynamicCategoryItem,
} from "@/components/navigation/sidebar-utils";

type HoverHandler = (
  e: MouseEvent<HTMLElement> | FocusEvent<HTMLElement>,
  label: string,
) => void;

function CommunityNavItemsView({
  pathname,
  blogType,
  collapsed,
  onHover,
  onLeave,
}: {
  pathname: string;
  blogType: string | null;
  collapsed: boolean;
  onHover: HoverHandler;
  onLeave: () => void;
}) {
  const blogItems = useMemo(
    () => (getNavCategory("blog")?.items ?? []).filter((item) => item.enabled),
    [],
  );
  const bangladeshItems = useMemo(
    () =>
      (getNavCategory("bangladesh")?.items ?? []).filter(
        // Compact cross-section shortcut inside Community; full list is on Bangladesh routes.
        (item) => item.enabled && item.id === "bd-figures",
      ),
    [],
  );
  const infoCategories = useMemo(
    () =>
      ["international", "islam", "signs"]
        .map((id) => getNavCategory(id))
        .filter((cat): cat is NavCategory => Boolean(cat)),
    [],
  );

  const syntheticParams = useMemo(() => {
    if (!blogType) return null;
    const params = new URLSearchParams();
    params.set("type", blogType);
    return params;
  }, [blogType]);

  const isAllActive =
    pathname === "/community" && (!blogType || blogType === "all");

  return (
    <div className="space-y-4">
      <div className="space-y-0.5">
        <SidebarItem
          href="/community"
          label="সব পোস্ট"
          icon={Layers}
          isActive={isAllActive}
          collapsed={collapsed}
          onHover={onHover}
          onLeave={onLeave}
        />
        {blogItems.map((item) => (
          <SidebarItem
            key={item.id}
            href={item.href}
            label={item.label}
            iconName={item.icon}
            isActive={isRegistryItemActive(item, pathname, syntheticParams)}
            collapsed={collapsed}
            onHover={onHover}
            onLeave={onLeave}
          />
        ))}
      </div>

      {bangladeshItems.length > 0 && (
        <section
          aria-labelledby="sidebar-blog-bangladesh"
          className="space-y-0.5 border-t border-[var(--surface-hairline)] pt-3"
        >
          {!collapsed && (
            <div
              id="sidebar-blog-bangladesh"
              data-sidebar-text="true"
              className="px-2 pb-1.5 text-xs font-medium text-[var(--text-muted)]"
            >
              বাংলাদেশ
            </div>
          )}
          {bangladeshItems.map((item) => (
            <SidebarItem
              key={item.id}
              href={item.href}
              label={item.label}
              iconName={item.icon}
              isActive={isRegistryItemActive(item, pathname)}
              collapsed={collapsed}
              onHover={onHover}
              onLeave={onLeave}
            />
          ))}
        </section>
      )}

      {infoCategories.length > 0 && (
        <section
          aria-labelledby="sidebar-blog-infobank"
          className="space-y-0.5 border-t border-[var(--surface-hairline)] pt-3"
        >
          {!collapsed && (
            <div
              id="sidebar-blog-infobank"
              data-sidebar-text="true"
              className="px-2 pb-1.5 text-xs font-medium text-[var(--text-muted)]"
            >
              তথ্যভান্ডার
            </div>
          )}
          {infoCategories.map((cat) => (
            <SidebarItem
              key={cat.id}
              href={getCategorySidebarHref(cat)}
              label={cat.shortTitle}
              iconName={cat.icon}
              isActive={pathname.startsWith(`/${cat.id}`)}
              collapsed={collapsed}
              onHover={onHover}
              onLeave={onLeave}
            />
          ))}
        </section>
      )}
    </div>
  );
}

function CommunityNavItems({
  pathname,
  collapsed,
  onHover,
  onLeave,
}: {
  pathname: string;
  collapsed: boolean;
  onHover: HoverHandler;
  onLeave: () => void;
}) {
  const searchParams = useSearchParams();
  const blogType = searchParams.get("type");

  return (
    <CommunityNavItemsView
      pathname={pathname}
      blogType={blogType}
      collapsed={collapsed}
      onHover={onHover}
      onLeave={onLeave}
    />
  );
}

function RegistryModuleItems({
  categoryId,
  pathname,
  collapsed,
  onHover,
  onLeave,
}: {
  categoryId: string;
  pathname: string;
  collapsed: boolean;
  onHover: HoverHandler;
  onLeave: () => void;
}) {
  const items = useMemo(
    () =>
      (getNavCategory(categoryId)?.items ?? []).filter((item) => item.enabled),
    [categoryId],
  );

  return (
    <div className="space-y-0.5">
      {items.map((item) => (
        <SidebarItem
          key={item.id}
          href={item.href}
          label={item.label}
          iconName={item.icon}
          isActive={isRegistryItemActive(item, pathname)}
          collapsed={collapsed}
          onHover={onHover}
          onLeave={onLeave}
        />
      ))}
    </div>
  );
}

export default function Sidebar() {
  const { openSettingsModal } = useSettingsModal();
  const pathname = usePathname();
  const { isCollapsed, isMounted, toggleCollapsed } = useSidebar();

  const [tooltip, setTooltip] = useState<{ label: string; top: number } | null>(
    null,
  );
  const [showAllModules, setShowAllModules] = useState(false);

  const sections = useMemo(() => getOrganizedSidebarSections(), []);

  const converterItems = useMemo(
    () =>
      (getNavCategory("converter")?.items ?? []).filter((item) => item.enabled),
    [],
  );

  const primaryConverters = useMemo(
    () => converterItems.filter((item) => PRIMARY_CONVERTER_IDS.has(item.id)),
    [converterItems],
  );

  const extraConverters = useMemo(
    () => converterItems.filter((item) => !PRIMARY_CONVERTER_IDS.has(item.id)),
    [converterItems],
  );

  const [isExtraConvertersOpen, setIsExtraConvertersOpen] = useState(() =>
    extraConverters.some((item) => pathname.startsWith(item.href)),
  );

  const activeModule = useMemo(() => resolveActiveModule(pathname), [pathname]);
  const activeModuleTitle = useMemo(
    () => getActiveModuleTitle(activeModule, pathname),
    [activeModule, pathname],
  );

  const [prevPathname, setPrevPathname] = useState(pathname);
  if (prevPathname !== pathname) {
    setPrevPathname(pathname);
    if (showAllModules) setShowAllModules(false);
    if (tooltip !== null) setTooltip(null);
    if (
      !isExtraConvertersOpen &&
      extraConverters.some((item) => pathname.startsWith(item.href))
    ) {
      setIsExtraConvertersOpen(true);
    }
  }

  const [contactCategories, setContactCategories] = useState<
    DynamicCategoryItem[]
  >([]);
  const [signCategories, setSignCategories] = useState<DynamicCategoryItem[]>(
    [],
  );

  useEffect(() => {
    let active = true;

    if (activeModule === "contact") {
      fetchSidebarContactCategories()
        .then((res) => {
          if (active && res.length > 0) setContactCategories(res);
        })
        .catch(() => undefined);
    }

    if (activeModule === "signs") {
      fetchSidebarSignCategories()
        .then((res) => {
          if (active && res.length > 0) setSignCategories(res);
        })
        .catch(() => undefined);
    }

    return () => {
      active = false;
    };
  }, [activeModule]);

  const collapsed = isCollapsed;

  const handleMouseEnter = useCallback<HoverHandler>(
    (e, label) => {
      if (!collapsed || typeof window === "undefined") return;
      const rect = e.currentTarget.getBoundingClientRect();
      const clampedTop = Math.min(
        Math.max(rect.top + rect.height / 2, 24),
        window.innerHeight - 24,
      );
      setTooltip({ label, top: clampedTop });
    },
    [collapsed],
  );

  const handleMouseLeave = useCallback(() => {
    setTooltip(null);
  }, []);

  const mediaItems = useMemo(
    () => (getNavCategory("media")?.items ?? []).filter((item) => item.enabled),
    [],
  );

  const preMountWidthClasses = !isMounted
    ? "w-60 xl:w-64 [[data-sidebar-style=rail]_&]:w-16 max-xl:[[data-sidebar-style=auto]_&]:w-16 [[data-sidebar-style=rail]_&_[data-sidebar-text]]:hidden max-xl:[[data-sidebar-style=auto]_&_[data-sidebar-text]]:hidden [[data-sidebar-style=rail]_&_[data-sidebar-row]]:justify-center [[data-sidebar-style=rail]_&_[data-sidebar-row]]:px-0 max-xl:[[data-sidebar-style=auto]_&_[data-sidebar-row]]:justify-center max-xl:[[data-sidebar-style=auto]_&_[data-sidebar-row]]:px-0 [[data-sidebar-style=rail]_&_[data-sidebar-search]]:border-transparent [[data-sidebar-style=rail]_&_[data-sidebar-search]]:bg-transparent [[data-sidebar-style=rail]_&_[data-sidebar-search]]:shadow-none max-xl:[[data-sidebar-style=auto]_&_[data-sidebar-search]]:border-transparent max-xl:[[data-sidebar-style=auto]_&_[data-sidebar-search]]:bg-transparent max-xl:[[data-sidebar-style=auto]_&_[data-sidebar-search]]:shadow-none [[data-sidebar-style=rail]_&_[data-sidebar-header]]:justify-center max-xl:[[data-sidebar-style=auto]_&_[data-sidebar-header]]:justify-center"
    : collapsed
      ? "w-16"
      : "w-60 xl:w-64";

  return (
    <aside
      aria-label="সাইডবার নেভিগেশন"
      className={`surface-glass hidden shrink-0 flex-col overflow-x-hidden shadow-[1px_0_0_var(--surface-hairline)] md:sticky md:top-0 md:flex md:h-dvh ${
        isMounted
          ? "transition-[width] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
          : ""
      } ${preMountWidthClasses}`}
      onMouseLeave={handleMouseLeave}
    >
      {/* Tooltip for collapsed rail */}
      {collapsed && tooltip && (
        <div
          role="tooltip"
          className="pointer-events-none fixed left-18 z-60 -translate-y-1/2 whitespace-nowrap rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1.5 text-xs font-medium text-zinc-50 shadow-sm dark:border-zinc-200 dark:bg-zinc-100 dark:text-zinc-900"
          style={{ top: tooltip.top }}
        >
          {tooltip.label}
        </div>
      )}

      {/* Header */}
      <div
        data-sidebar-header="true"
        className="flex h-14 shrink-0 items-center justify-between border-b border-[var(--surface-hairline)] px-3"
      >
        {!collapsed ? (
          <>
            <Link
              href="/"
              data-sidebar-row="true"
              className="flex min-h-10 min-w-0 items-center gap-2 rounded-lg px-2 text-base font-semibold text-[var(--text-primary)] transition-colors duration-150 hover:bg-[var(--surface-raised)]"
            >
              <span
                aria-hidden="true"
                className="flex size-5 shrink-0 items-center justify-center"
              >
                <BrandIcon className="size-5" />
              </span>
              <span data-sidebar-text="true" className="truncate">
                Totthobox
              </span>
            </Link>

            <button
              type="button"
              data-sidebar-text="true"
              onClick={toggleCollapsed}
              className="flex min-h-10 min-w-10 shrink-0 items-center justify-center rounded-lg text-[var(--text-muted)] transition-colors duration-150 hover:bg-[var(--surface-raised)] hover:text-[var(--text-primary)] motion-reduce:transition-none"
              title="সাইডবার সংকুচিত করুন"
              aria-label="সাইডবার সংকুচিত করুন"
              aria-expanded={true}
            >
              <PanelLeftClose className="size-4" strokeWidth={1.5} />
            </button>
          </>
        ) : (
          <button
            type="button"
            aria-label="সাইডবার প্রসারিত করুন"
            aria-expanded={false}
            className="group relative flex min-h-10 w-full cursor-pointer items-center justify-center rounded-lg transition-colors duration-150 hover:bg-[var(--surface-raised)] motion-reduce:transition-none"
            onMouseEnter={(e) => handleMouseEnter(e, "সাইডবার প্রসারিত করুন")}
            onMouseLeave={handleMouseLeave}
            onFocus={(e) => handleMouseEnter(e, "সাইডবার প্রসারিত করুন")}
            onBlur={handleMouseLeave}
            onClick={toggleCollapsed}
          >
            <span className="flex size-5 items-center justify-center transition-opacity duration-150 group-hover:opacity-0 group-focus-visible:opacity-0">
              <BrandIcon className="size-5" />
            </span>
            <span className="absolute inset-0 flex items-center justify-center text-[var(--text-primary)] opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100">
              <PanelLeft className="size-4" strokeWidth={1.5} />
            </span>
          </button>
        )}
      </div>

      {/* Scrollable Navigation */}
      <div
        className="flex-1 space-y-3 overflow-y-auto overscroll-contain p-3"
        onScroll={handleMouseLeave}
      >
        <SearchTrigger
          className="w-full"
          collapsed={collapsed}
          onHover={handleMouseEnter}
          onLeave={handleMouseLeave}
          showLabel={true}
        />

        {activeModule && !showAllModules ? (
          <div className="space-y-2">
            {!collapsed && (
              <div
                data-sidebar-text="true"
                className="flex items-center justify-between gap-2 pt-1"
              >
                <span className="truncate px-2 text-xs font-medium text-[var(--text-muted)]">
                  {activeModuleTitle}
                </span>

                <button
                  type="button"
                  onClick={() => setShowAllModules(true)}
                  className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-lg px-2 text-xs font-medium text-[var(--accent-ink)] transition-colors duration-150 hover:bg-[var(--accent-soft)] motion-reduce:transition-none"
                >
                  <LayoutGrid className="size-3.5" strokeWidth={1.5} />
                  <span>সব বিভাগ</span>
                </button>
              </div>
            )}

            {activeModule === "community" && (
              <Suspense
                fallback={
                  <CommunityNavItemsView
                    pathname={pathname}
                    blogType={null}
                    collapsed={collapsed}
                    onHover={handleMouseEnter}
                    onLeave={handleMouseLeave}
                  />
                }
              >
                <CommunityNavItems
                  pathname={pathname}
                  collapsed={collapsed}
                  onHover={handleMouseEnter}
                  onLeave={handleMouseLeave}
                />
              </Suspense>
            )}

            {activeModule === "international" && (
              <RegistryModuleItems
                categoryId="international"
                pathname={pathname}
                collapsed={collapsed}
                onHover={handleMouseEnter}
                onLeave={handleMouseLeave}
              />
            )}

            {activeModule === "tools" && (
              <RegistryModuleItems
                categoryId="tools"
                pathname={pathname}
                collapsed={collapsed}
                onHover={handleMouseEnter}
                onLeave={handleMouseLeave}
              />
            )}

            {activeModule === "converter" && (
              <div className="space-y-0.5">
                {primaryConverters.map((item) => (
                  <SidebarItem
                    key={item.id}
                    href={item.href}
                    label={item.label}
                    iconName={item.icon}
                    isActive={isRegistryItemActive(item, pathname)}
                    collapsed={collapsed}
                    onHover={handleMouseEnter}
                    onLeave={handleMouseLeave}
                  />
                ))}

                {extraConverters.length > 0 && (
                  <div className="pt-1">
                    <button
                      type="button"
                      data-sidebar-row="true"
                      aria-expanded={isExtraConvertersOpen}
                      aria-label={`অন্যান্য পরিমাপ (${formatBanglaCount(extraConverters.length)})`}
                      onMouseEnter={(e) =>
                        handleMouseEnter(
                          e,
                          `অন্যান্য পরিমাপ (${formatBanglaCount(extraConverters.length)})`,
                        )
                      }
                      onMouseLeave={handleMouseLeave}
                      onFocus={(e) =>
                        handleMouseEnter(
                          e,
                          `অন্যান্য পরিমাপ (${formatBanglaCount(extraConverters.length)})`,
                        )
                      }
                      onBlur={handleMouseLeave}
                      onClick={() => setIsExtraConvertersOpen((prev) => !prev)}
                      className={`group flex min-h-10 w-full items-center rounded-lg text-xs font-medium text-[var(--text-secondary)] transition-colors duration-150 hover:bg-[var(--surface-raised)] hover:text-[var(--text-primary)] motion-reduce:transition-none ${
                        collapsed
                          ? "justify-center px-0"
                          : "justify-between px-2"
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-2">
                        <span
                          aria-hidden="true"
                          className="flex size-5 shrink-0 items-center justify-center"
                        >
                          <Layers
                            className="size-4 text-[var(--text-muted)] transition-colors group-hover:text-[var(--text-primary)]"
                            strokeWidth={1.5}
                          />
                        </span>
                        {!collapsed && (
                          <span data-sidebar-text="true" className="truncate">
                            অন্যান্য পরিমাপ (
                            {formatBanglaCount(extraConverters.length)})
                          </span>
                        )}
                      </span>
                      {!collapsed &&
                        (isExtraConvertersOpen ? (
                          <ChevronDown
                            className="size-3.5 shrink-0 text-[var(--text-muted)]"
                            strokeWidth={1.5}
                          />
                        ) : (
                          <ChevronRight
                            className="size-3.5 shrink-0 text-[var(--text-muted)]"
                            strokeWidth={1.5}
                          />
                        ))}
                    </button>

                    {isExtraConvertersOpen && (
                      <div
                        className={`space-y-0.5 pt-1 ${
                          isMounted && !collapsed
                            ? "ml-4 border-l border-[var(--surface-hairline)] pl-2"
                            : ""
                        }`}
                      >
                        {extraConverters.map((item) => (
                          <SidebarItem
                            key={item.id}
                            href={item.href}
                            label={item.label}
                            iconName={item.icon}
                            isActive={isRegistryItemActive(item, pathname)}
                            collapsed={collapsed}
                            onHover={handleMouseEnter}
                            onLeave={handleMouseLeave}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {activeModule === "bangla" && (
              <RegistryModuleItems
                categoryId="bangla"
                pathname={pathname}
                collapsed={collapsed}
                onHover={handleMouseEnter}
                onLeave={handleMouseLeave}
              />
            )}

            {activeModule === "bangladesh" && (
              <RegistryModuleItems
                categoryId="bangladesh"
                pathname={pathname}
                collapsed={collapsed}
                onHover={handleMouseEnter}
                onLeave={handleMouseLeave}
              />
            )}

            {activeModule === "islam" && (
              <RegistryModuleItems
                categoryId="islam"
                pathname={pathname}
                collapsed={collapsed}
                onHover={handleMouseEnter}
                onLeave={handleMouseLeave}
              />
            )}

            {activeModule === "contact" && (
              <div className="space-y-0.5">
                {!contactCategories.some((cat) => cat.slug === "police") && (
                  <SidebarItem
                    href="/contact/police"
                    label="বাংলাদেশ পুলিশ"
                    icon={PhoneCall}
                    isActive={pathname === "/contact/police"}
                    collapsed={collapsed}
                    onHover={handleMouseEnter}
                    onLeave={handleMouseLeave}
                  />
                )}
                {contactCategories.map((cat) => (
                  <SidebarItem
                    key={cat.slug || cat.id}
                    href={`/contact/${cat.slug}`}
                    label={cat.name}
                    icon={cat.slug === "police" ? PhoneCall : Phone}
                    isActive={pathname === `/contact/${cat.slug}`}
                    collapsed={collapsed}
                    onHover={handleMouseEnter}
                    onLeave={handleMouseLeave}
                  />
                ))}
              </div>
            )}

            {activeModule === "signs" && (
              <div className="space-y-0.5">
                <SidebarItem
                  href="/signs/all"
                  label="সকল প্রতীক নির্দেশিকা"
                  iconName="Shield"
                  isActive={pathname === "/signs/all"}
                  collapsed={collapsed}
                  onHover={handleMouseEnter}
                  onLeave={handleMouseLeave}
                />
                {signCategories.length > 0
                  ? signCategories
                      .filter((cat) => cat.slug !== "all")
                      .map((cat) => (
                        <SidebarItem
                          key={cat.slug || cat.id}
                          href={`/signs/${cat.slug}`}
                          label={cat.name}
                          iconName={getSignCategoryIconName(cat.slug)}
                          isActive={pathname === `/signs/${cat.slug}`}
                          collapsed={collapsed}
                          onHover={handleMouseEnter}
                          onLeave={handleMouseLeave}
                        />
                      ))
                  : (getNavCategory("signs")?.items ?? [])
                      .filter(
                        (item) => item.enabled && item.href !== "/signs/all",
                      )
                      .map((item) => (
                        <SidebarItem
                          key={item.id}
                          href={item.href}
                          label={item.label}
                          iconName={item.icon}
                          isActive={isRegistryItemActive(item, pathname)}
                          collapsed={collapsed}
                          onHover={handleMouseEnter}
                          onLeave={handleMouseLeave}
                        />
                      ))}
              </div>
            )}

            {activeModule === "news" && (
              <div className="space-y-3">
                <div className="space-y-0.5">
                  {mediaItems.map((item) => (
                    <SidebarItem
                      key={item.id}
                      href={item.href}
                      label={item.label}
                      iconName={item.icon}
                      isActive={isRegistryItemActive(item, pathname)}
                      collapsed={collapsed}
                      onHover={handleMouseEnter}
                      onLeave={handleMouseLeave}
                    />
                  ))}
                </div>
              </div>
            )}

            {activeModule === "settings" && (
              <div className="space-y-0.5">
                <SidebarItem
                  href="/settings/profile"
                  label="প্রোফাইল"
                  icon={User}
                  isActive={pathname === "/settings/profile"}
                  collapsed={collapsed}
                  onHover={handleMouseEnter}
                  onLeave={handleMouseLeave}
                />
                <SidebarItem
                  href="/settings/community"
                  label="আমার পোস্টসমূহ"
                  icon={FileText}
                  isActive={pathname.startsWith("/settings/community")}
                  collapsed={collapsed}
                  onHover={handleMouseEnter}
                  onLeave={handleMouseLeave}
                />
                <SidebarItem
                  href="/settings/password"
                  label="পাসওয়ার্ড"
                  icon={Lock}
                  isActive={pathname === "/settings/password"}
                  collapsed={collapsed}
                  onHover={handleMouseEnter}
                  onLeave={handleMouseLeave}
                />
                <SidebarItem
                  href="/settings/delete-account"
                  label="অ্যাকাউন্ট মুছুন"
                  icon={Trash2}
                  isActive={pathname === "/settings/delete-account"}
                  collapsed={collapsed}
                  onHover={handleMouseEnter}
                  onLeave={handleMouseLeave}
                />
              </div>
            )}

            <div className="space-y-0.5 border-t border-[var(--surface-hairline)] pt-3">
              {collapsed && (
                <button
                  type="button"
                  onClick={() => setShowAllModules(true)}
                  aria-label="সব বিভাগ দেখুন"
                  onMouseEnter={(e) => handleMouseEnter(e, "সব বিভাগ দেখুন")}
                  onMouseLeave={handleMouseLeave}
                  onFocus={(e) => handleMouseEnter(e, "সব বিভাগ দেখুন")}
                  onBlur={handleMouseLeave}
                  className="group flex min-h-10 w-full items-center justify-center rounded-lg text-[var(--accent-ink)] transition-colors duration-150 hover:bg-[var(--accent-soft)] motion-reduce:transition-none"
                >
                  <span className="flex size-5 items-center justify-center">
                    <LayoutGrid className="size-4" strokeWidth={1.5} />
                  </span>
                </button>
              )}

              <SidebarItem
                href="/services"
                label="সকল সেবার তালিকা"
                icon={Layers}
                isActive={pathname === "/services"}
                collapsed={collapsed}
                onHover={handleMouseEnter}
                onLeave={handleMouseLeave}
              />
            </div>
          </div>
        ) : (
          <nav className="space-y-3" aria-label="সকল বিভাগ ও মডিউল">
            {activeModule && !collapsed && (
              <div
                data-sidebar-text="true"
                className="flex items-center justify-between gap-2 pt-1"
              >
                <span className="px-2 text-xs font-medium text-[var(--text-muted)]">
                  সব বিভাগ
                </span>
                <button
                  type="button"
                  onClick={() => setShowAllModules(false)}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-lg px-2 text-xs font-medium text-[var(--accent-ink)] transition-colors duration-150 hover:bg-[var(--accent-soft)] motion-reduce:transition-none"
                >
                  <ArrowLeft className="size-3.5" strokeWidth={1.5} />
                  <span>{activeModuleTitle || "বর্তমান মডিউল"}</span>
                </button>
              </div>
            )}

            {activeModule && collapsed && (
              <button
                type="button"
                onClick={() => setShowAllModules(false)}
                aria-label={`${activeModuleTitle || "বর্তমান মডিউল"}-এ ফিরুন`}
                onMouseEnter={(e) =>
                  handleMouseEnter(
                    e,
                    `${activeModuleTitle || "বর্তমান মডিউল"}-এ ফিরুন`,
                  )
                }
                onMouseLeave={handleMouseLeave}
                onFocus={(e) =>
                  handleMouseEnter(
                    e,
                    `${activeModuleTitle || "বর্তমান মডিউল"}-এ ফিরুন`,
                  )
                }
                onBlur={handleMouseLeave}
                className="flex min-h-10 w-full items-center justify-center rounded-lg text-[var(--accent-ink)] transition-colors duration-150 hover:bg-[var(--accent-soft)] motion-reduce:transition-none"
              >
                <span className="flex size-5 items-center justify-center">
                  <ArrowLeft className="size-4" strokeWidth={1.5} />
                </span>
              </button>
            )}

            {collapsed ? (
              <div className="space-y-0.5">
                {sections
                  .flatMap((section) => section.categories)
                  .map((cat) => (
                    <SidebarItem
                      key={cat.id}
                      href={getCategorySidebarHref(cat)}
                      label={cat.shortTitle}
                      iconName={cat.icon}
                      isActive={isCategoryActive(cat.id, activeModule)}
                      collapsed={true}
                      onHover={handleMouseEnter}
                      onLeave={handleMouseLeave}
                    />
                  ))}
              </div>
            ) : (
              sections.map((section, idx) => {
                const headingId = `sidebar-section-${section.id}`;
                return (
                  <section
                    key={section.id}
                    aria-labelledby={headingId}
                    className={`space-y-0.5 ${
                      idx > 0
                        ? "border-t border-[var(--surface-hairline)] pt-3"
                        : ""
                    }`}
                  >
                    <div
                      id={headingId}
                      data-sidebar-text="true"
                      className="px-2 pb-1.5 text-xs font-medium text-[var(--text-muted)]"
                    >
                      {section.title}
                    </div>
                    {section.categories.map((cat) => (
                      <SidebarItem
                        key={cat.id}
                        href={getCategorySidebarHref(cat)}
                        label={cat.shortTitle}
                        iconName={cat.icon}
                        isActive={isCategoryActive(cat.id, activeModule)}
                        collapsed={false}
                        onHover={handleMouseEnter}
                        onLeave={handleMouseLeave}
                      />
                    ))}
                  </section>
                );
              })
            )}

            <div className="space-y-0.5 border-t border-[var(--surface-hairline)] pt-3">
              <SidebarItem
                href="/ai/chat"
                label="Totthobox AI"
                icon={MessageSquare}
                isActive={pathname.startsWith("/ai")}
                collapsed={collapsed}
                onHover={handleMouseEnter}
                onLeave={handleMouseLeave}
              />
              <SidebarItem
                href="/services"
                label="সকল সেবার তালিকা"
                icon={Layers}
                isActive={pathname === "/services"}
                collapsed={collapsed}
                onHover={handleMouseEnter}
                onLeave={handleMouseLeave}
              />
            </div>
          </nav>
        )}
      </div>

      {/* Footer */}
      <div className="sticky bottom-0 shrink-0 space-y-2 border-t border-[var(--surface-hairline)] p-3">
        <SidebarThemeControl
          collapsed={collapsed}
          onOpenSettings={openSettingsModal}
          onHover={handleMouseEnter}
          onLeave={handleMouseLeave}
        />

        <ProfileMenu
          variant="sidebar"
          collapsed={collapsed}
          onHover={handleMouseEnter}
          onLeave={handleMouseLeave}
        />
      </div>
    </aside>
  );
}
