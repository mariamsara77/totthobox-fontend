"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bookmark, Home, Menu, Plus, Search } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useMobileNav } from "@/context/MobileNavContext";
import { useSearchModal } from "@/context/SearchModalContext";

const ITEM_BASE =
  "relative flex h-full min-h-11 min-w-11 flex-col items-center justify-center gap-0.5 px-1 text-xs font-medium transition-[color,transform] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--accent-primary)] motion-reduce:transition-none";

const IDLE =
  "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100";

interface NavLinkProps {
  href: string;
  label: string;
  Icon: LucideIcon;
  active: boolean;
}

function NavLink({ href, label, Icon, active }: NavLinkProps) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`${ITEM_BASE} ${
        active ? "font-semibold text-[var(--accent-ink)]" : IDLE
      }`}
    >
      {active && (
        <span
          aria-hidden="true"
          className="absolute inset-x-0 top-0 mx-auto h-0.5 w-8 rounded-full bg-[var(--accent-primary)]"
        />
      )}
      <Icon
        className="size-5"
        strokeWidth={active ? 2 : 1.5}
        aria-hidden="true"
      />
      <span className="max-w-full truncate">{label}</span>
    </Link>
  );
}

export default function MobileBottomNav() {
  const pathname = usePathname();
  const { isDrawerOpen, isSavedOpen, openDrawer, openSaved } = useMobileNav();
  const { openSearchModal } = useSearchModal();

  // Hide on messaging / AI chat routes so the composer is never covered on mobile
  const isChatRoute =
    pathname.startsWith("/messages") || pathname.startsWith("/ai/chat");
  if (isChatRoute) return null;

  const isHome = pathname === "/";
  const isCreatePost = pathname.startsWith("/community/create");
  return (
    <nav
      aria-label="মোবাইল বটম নেভিগেশন"
      className="pb-safe surface-glass fixed inset-x-0 bottom-0 z-40 shadow-[0_-1px_0_var(--surface-hairline)] md:hidden"
    >
      <div className="grid h-14 grid-cols-5 items-stretch">
        <NavLink href="/" label="হোম" Icon={Home} active={isHome} />
        <button
          type="button"
          onClick={openSearchModal}
          aria-label="অনুসন্ধান করুন"
          className={`${ITEM_BASE} ${IDLE}`}
        >
          <Search className="size-5" strokeWidth={1.5} aria-hidden="true" />
          <span className="max-w-full truncate">খুঁজুন</span>
        </button>
        <Link
          href="/community/create"
          aria-label="নতুন পোস্ট তৈরি করুন"
          aria-current={isCreatePost ? "page" : undefined}
          className="relative flex h-full min-h-11 min-w-11 items-center justify-center px-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--accent-primary)]"
        >
          <span
            className={`flex size-10 items-center justify-center rounded-full bg-[var(--accent-primary)] text-white shadow-sm transition-transform active:scale-95 motion-reduce:transition-none ${
              isCreatePost
                ? "ring-2 ring-[var(--accent-primary)]/35"
                : "hover:opacity-90"
            }`}
          >
            <Plus className="size-5" strokeWidth={2.25} aria-hidden="true" />
          </span>
        </Link>

        <button
          type="button"
          onClick={openSaved}
          aria-label="সংরক্ষিত ও সাম্প্রতিক"
          aria-expanded={isSavedOpen}
          className={`${ITEM_BASE} ${
            isSavedOpen ? "font-semibold text-[var(--accent-ink)]" : IDLE
          }`}
        >
          {isSavedOpen && (
            <span
              aria-hidden="true"
              className="absolute inset-x-0 top-0 mx-auto h-0.5 w-8 rounded-full bg-[var(--accent-primary)]"
            />
          )}
          <Bookmark
            className="size-5"
            strokeWidth={isSavedOpen ? 2 : 1.5}
            aria-hidden="true"
          />
          <span className="max-w-full truncate">সংরক্ষিত</span>
        </button>

        <button
          type="button"
          onClick={openDrawer}
          aria-label="পূর্ণ মেনু ও থিম সেটিংস"
          aria-expanded={isDrawerOpen}
          className={`${ITEM_BASE} ${
            isDrawerOpen ? "font-semibold text-[var(--accent-ink)]" : IDLE
          }`}
        >
          {isDrawerOpen && (
            <span
              aria-hidden="true"
              className="absolute inset-x-0 top-0 mx-auto h-0.5 w-8 rounded-full bg-[var(--accent-primary)]"
            />
          )}
          <Menu
            className="size-5"
            strokeWidth={isDrawerOpen ? 2 : 1.5}
            aria-hidden="true"
          />
          <span className="max-w-full truncate">মেনু</span>
        </button>
      </div>
    </nav>
  );
}
