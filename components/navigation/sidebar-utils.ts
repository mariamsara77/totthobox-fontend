import {
  getNavCategory,
  getNavGroups,
  type NavCategory,
  type NavItem,
} from "@/config/navigation";

export interface DynamicCategoryItem {
  id?: string | number;
  slug: string;
  name: string;
}

export interface SidebarSectionGroup {
  id: string;
  title: string;
  categories: NavCategory[];
}

export type ActiveSidebarModule =
  | "community"
  | "international"
  | "tools"
  | "converter"
  | "bangla"
  | "bangladesh"
  | "islam"
  | "contact"
  | "signs"
  | "news"
  | "settings";

export const PRIMARY_CONVERTER_IDS = new Set([
  "conv-currency",
  "conv-number-word",
  "conv-adarshalipi",
  "conv-image",
  "conv-document",
  "conv-media",
  "conv-file-data",
]);

const SIGN_SLUG_ICONS: Record<string, string> = {
  all: "Shield",
  "trafik-sain": "Navigation",
  emergency: "LifeBuoy",
  agun: "Flame",
};

const API_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "https://admin.totthobox.com";

let cachedContactCategories: DynamicCategoryItem[] | null = null;
let cachedSignCategories: DynamicCategoryItem[] | null = null;
let contactPromise: Promise<DynamicCategoryItem[]> | null = null;
let signPromise: Promise<DynamicCategoryItem[]> | null = null;

/** Format numbers cleanly using Bangla digits for inline Bangla UI counts. */
export function formatBanglaCount(value: number): string {
  return value.toLocaleString("bn-BD");
}

/** Resolve the primary landing route for a top-level navigation category. */
export function getCategorySidebarHref(cat: NavCategory): string {
  if (cat.viewAllHref && !cat.viewAllHref.includes("#")) {
    return cat.viewAllHref;
  }
  return (
    cat.items.find((item) => item.enabled)?.href ??
    cat.viewAllHref ??
    "/services"
  );
}

/** Determine which top-level module owns the current pathname. */
/** Determine which top-level module owns the current pathname. */
export function resolveActiveModule(
  pathname: string,
): ActiveSidebarModule | null {
  if (pathname.startsWith("/community")) return "community";
  if (pathname.startsWith("/international")) return "international";
  if (pathname.startsWith("/tools") || pathname.startsWith("/pdf-editor")) {
    return "tools";
  }
  if (pathname.startsWith("/converter")) return "converter";

  // ★★★ সবচেয়ে গুরুত্বপূর্ণ পরিবর্তন ★★★
  // দীর্ঘ prefix আগে চেক করতে হবে
  if (pathname === "/bangladesh" || pathname.startsWith("/bangladesh/")) {
    return "bangladesh";
  }
  if (pathname === "/bangla" || pathname.startsWith("/bangla/")) {
    return "bangla";
  }

  if (pathname.startsWith("/islam")) return "islam";
  if (pathname.startsWith("/contact")) return "contact";
  if (pathname.startsWith("/signs")) return "signs";
  if (pathname.startsWith("/live-tv")) {
    return "news";
  }
  if (pathname.startsWith("/settings")) return "settings";
  return null;
}

/** Resolve the display title for an active sidebar module. */
export function getActiveModuleTitle(
  activeModule: ActiveSidebarModule | null,
  pathname?: string,
): string {
  switch (activeModule) {
    case "community":
      return getNavCategory("blog")?.title ?? "ব্লগ ও কমিউনিটি";
    case "international":
      return getNavCategory("international")?.shortTitle ?? "আন্তর্জাতিক";
    case "tools":
      return getNavCategory("tools")?.shortTitle ?? "টুলস";
    case "converter":
      return getNavCategory("converter")?.shortTitle ?? "রূপান্তর";
    case "bangla":
      if (pathname?.startsWith("/bangla/holiday")) return "সরকারি ছুটি";
      return getNavCategory("bangla")?.title ?? "ক্যালেন্ডার ও ছুটি";
    case "bangladesh":
      return getNavCategory("bangladesh")?.shortTitle ?? "বাংলাদেশ";
    case "islam":
      return getNavCategory("islam")?.shortTitle ?? "ইসলামিক";
    case "contact":
      return getNavCategory("emergency")?.shortTitle ?? "জরুরি সেবা";
    case "signs":
      return getNavCategory("signs")?.shortTitle ?? "সংকেত";
    case "news":
      return getNavCategory("media")?.shortTitle ?? "সংবাদ";
    case "settings":
      return "অ্যাকাউন্ট সেটিংস";
    default:
      return "";
  }
}

/** Check whether a category row corresponds to the active route module. */
export function isCategoryActive(
  catId: string,
  activeModule: ActiveSidebarModule | null,
): boolean {
  if (!activeModule) return false;
  if (catId === "blog") return activeModule === "community";
  if (catId === "emergency") return activeModule === "contact";
  if (catId === "media") return activeModule === "news";
  return catId === activeModule;
}

/** Check whether a single navigation registry item matches the current route. */
export function isRegistryItemActive(
  item: NavItem,
  pathname: string,
  searchParams?: URLSearchParams | null,
): boolean {
  const [targetPath, queryString] = item.href.split("?");
  if (queryString) {
    if (pathname !== targetPath || !searchParams) return false;
    const expected = new URLSearchParams(queryString);
    for (const [key, val] of expected.entries()) {
      if (searchParams.get(key) !== val) return false;
    }
    return true;
  }

  if (
    item.href === "/international/all-country" &&
    pathname.startsWith("/international/country/")
  ) {
    return true;
  }

  return pathname === targetPath || pathname.startsWith(`${targetPath}/`);
}

/**
 * Organize NAVIGATION_REGISTRY categories into three scannable sections
 * without repeating single-item group titles above identical category rows.
 */
export function getOrganizedSidebarSections(): SidebarSectionGroup[] {
  const groups = getNavGroups()
    .flatMap(({ categories }) => categories)
    .filter((cat) => cat.items.some((item) => item.enabled));

  const byId = new Map(groups.map((cat) => [cat.id, cat]));
  const pick = (ids: string[]): NavCategory[] =>
    ids
      .map((id) => byId.get(id))
      .filter((cat): cat is NavCategory => Boolean(cat));

  return [
    {
      id: "daily",
      title: "দৈনন্দিন সেবা",
      categories: pick(["tools", "converter", "bangla", "blog"]),
    },
    {
      id: "infobank",
      title: "তথ্যভান্ডার",
      categories: pick(["bangladesh", "international", "islam", "signs"]),
    },
    {
      id: "civic",
      title: "জরুরি ও সংবাদ",
      categories: pick(["emergency", "media"]),
    },
  ].filter((section) => section.categories.length > 0);
}

/** Sort contact categories so Bangladesh Police (999) stays first. */
export function sortContactCategories(
  categories: DynamicCategoryItem[],
): DynamicCategoryItem[] {
  return [...categories]
    .filter((cat) => cat?.slug && cat?.name)
    .sort((a, b) => (a.slug === "police" ? -1 : b.slug === "police" ? 1 : 0));
}

/** Resolve a matching Lucide icon name for a dynamic sign category slug. */
export function getSignCategoryIconName(slug: string): string {
  return SIGN_SLUG_ICONS[slug] ?? "ShieldAlert";
}

/** Fetch and cache dynamic emergency contact categories for the sidebar. */
export async function fetchSidebarContactCategories(): Promise<
  DynamicCategoryItem[]
> {
  if (cachedContactCategories) return cachedContactCategories;
  if (!contactPromise) {
    contactPromise = (async () => {
      const res = await fetch(`${API_URL}/api/sidebar/contact-categories`);
      if (!res.ok) return [];
      const data = await res.json();
      const sorted = Array.isArray(data) ? sortContactCategories(data) : [];
      if (sorted.length > 0) cachedContactCategories = sorted;
      return sorted;
    })().finally(() => {
      contactPromise = null;
    });
  }
  return contactPromise;
}

/** Fetch and cache dynamic safety sign categories for the sidebar. */
export async function fetchSidebarSignCategories(): Promise<
  DynamicCategoryItem[]
> {
  if (cachedSignCategories) return cachedSignCategories;
  if (!signPromise) {
    signPromise = (async () => {
      const res = await fetch(`${API_URL}/api/sidebar/sign-categories`);
      if (!res.ok) return [];
      const data = await res.json();
      const list = Array.isArray(data)
        ? data.filter((cat) => cat?.slug && cat?.name)
        : [];
      if (list.length > 0) cachedSignCategories = list;
      return list;
    })().finally(() => {
      signPromise = null;
    });
  }
  return signPromise;
}
