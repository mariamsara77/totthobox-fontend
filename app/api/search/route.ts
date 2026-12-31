import { NextRequest, NextResponse } from "next/server";
import { searchLocalCatalog } from "@/lib/search/catalog";
import { getAllCountries } from "@/lib/international/countries";
import { extractContentImage } from "@/lib/seo/extract-content-image";
import type { SearchItem } from "@/types/search";

const BACKEND_URL = process.env.BACKEND_URL || "https://admin.totthobox.com";

export const revalidate = 1800;

const CACHE_HEADERS = {
  "Cache-Control": "public, s-maxage=1800, stale-while-revalidate=86400",
  "CDN-Cache-Control": "public, s-maxage=1800, stale-while-revalidate=86400",
  "Cloudflare-CDN-Cache-Control": "public, s-maxage=1800, stale-while-revalidate=86400",
};

const BLOCKED_TYPES = new Set([
  "software",
  "font",
  "app",
  "apps",
  "news",
  "headline",
  "headlines",
  "live_tv",
  "live-tv",
  "tv",
]);

const BLOCKED_PATH_PREFIXES = [
  "/software",
  "/live-tv",
  "/news",
  "/api",
  "/auth",
  "/login",
  "/register",
  "/forgot-password",
  "/reset-password",
  "/settings",
  "/ai",
  "/messages",
  "/offline",
];

function normalizeSearchPath(rawUrl?: string | null): string {
  if (!rawUrl || typeof rawUrl !== "string") return "";
  let path = rawUrl.trim();
  if (/^https?:\/\/(?:www\.)?totthobox\.com(?:\/|$)/i.test(path)) {
    try {
      const parsed = new URL(path);
      path = `${parsed.pathname}${parsed.search}`;
    } catch {
      // keep raw
    }
  }
  return path.toLowerCase().replace(/\/+$/, "") || "/";
}

function isBlockedPath(pathname: string): boolean {
  if (!pathname) return true;
  return BLOCKED_PATH_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

async function searchCountries(query: string, maxResults = 5): Promise<SearchItem[]> {
  const norm = query.trim().toLowerCase();
  if (norm.length < 2) return [];

  try {
    const countries = await getAllCountries();
    const matches: SearchItem[] = [];

    for (const c of countries) {
      const bnName = (c.name_bengali || "").toLowerCase();
      const enName = (c.name || "").toLowerCase();
      const capital = (c.capital || "").toLowerCase();
      const continent = (c.continent || "").toLowerCase();
      const phone = (c.phone_code || "").toLowerCase();

      if (
        bnName.includes(norm) ||
        enName.includes(norm) ||
        capital.includes(norm) ||
        continent.includes(norm) ||
        (norm.startsWith("+") && phone.includes(norm))
      ) {
        matches.push({
          _search_title: c.name_bengali || c.name,
          _search_subtitle: [c.capital, c.continent].filter(Boolean).join(" • "),
          _search_label: "দেশ",
          _search_url: `/international/country/${encodeURIComponent(c.slug)}`,
          _search_icon: "globe",
          _search_color: "blue",
          _search_type: "country",
          _search_slug: c.slug,
          _search_extra: { category: c.continent || "আন্তর্জাতিক" },
        });
        if (matches.length >= maxResults) break;
      }
    }

    return matches;
  } catch {
    return [];
  }
}

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q")?.trim() || "";
  const limit = Math.min(
    Math.max(1, Number(req.nextUrl.searchParams.get("limit") || 10)),
    50,
  );

  if (q.length < 2) {
    return NextResponse.json(
      {
        items: [],
        scope: null,
        hasMore: false,
        total: 0,
      },
      { headers: CACHE_HEADERS },
    );
  }

  // 1. Instant local search (Tools, Converters, Hubs, Policies, Countries)
  // Always request extra room for local catalog so tools & converters are never truncated
  const localLimit = Math.max(limit, 20);
  const [localMatches, countryMatches] = await Promise.all([
    Promise.resolve(searchLocalCatalog(q, localLimit)),
    searchCountries(q, Math.min(6, limit)),
  ]);

  // 2. Query backend search API for deep database content (tourism, establishment, person, history, islam, dowa, holiday, sign)
  let backendItems: SearchItem[] = [];
  let backendHasMore = false;
  let backendTotal = 0;
  let backendScope: string | null = null;

  try {
    const res = await fetch(
      `${BACKEND_URL}/api/search?q=${encodeURIComponent(q)}&limit=${limit}`,
      {
        headers: { Accept: "application/json" },
        next: { revalidate: 1800 },
      },
    );

    if (res.ok) {
      const data = await res.json();
      backendItems = Array.isArray(data.items) ? data.items : [];
      backendHasMore = Boolean(data.hasMore);
      backendTotal = Number(data.total) || 0;
      backendScope = data.scope ?? null;
    }
  } catch (err) {
    console.warn(
      "[search/route] Backend search unavailable, serving local catalog:",
      err,
    );
  }

  // 3. Deduplicate by normalized pathname: Local Catalog > Countries > Backend Editorial
  const seenUrls = new Set<string>();
  const mergedItems: SearchItem[] = [];

  for (const item of [...localMatches, ...countryMatches]) {
    const key = normalizeSearchPath(item._search_url);
    if (key && !isBlockedPath(key) && !seenUrls.has(key)) {
      seenUrls.add(key);
      mergedItems.push({ ...item, _search_url: key });
    }
  }

  for (const item of backendItems) {
    const itemType = (item._search_type || "").toLowerCase();
    const key = normalizeSearchPath(item._search_url);
    if (BLOCKED_TYPES.has(itemType) || isBlockedPath(key)) {
      continue;
    }
    if (key && !seenUrls.has(key)) {
      seenUrls.add(key);
      const image = extractContentImage(item);
      mergedItems.push({
        ...item,
        _search_url: key,
        ...(image ? { _search_image: image } : {}),
      });
    }
  }

  const finalItems = mergedItems.slice(0, limit);
  const total = Math.max(mergedItems.length, localMatches.length + countryMatches.length + backendTotal);

  return NextResponse.json(
    {
      items: finalItems,
      scope: backendScope,
      hasMore: backendHasMore || mergedItems.length > limit,
      total,
    },
    { headers: CACHE_HEADERS },
  );
}
