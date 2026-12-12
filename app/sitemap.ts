import type { MetadataRoute } from "next";
import { getAllCountries } from "@/lib/countries";
import { isIndexableCountrySlug } from "@/config/indexable-countries";
import { isNonCanonicalTourismSlug } from "@/config/duplicate-landmarks";
import {
  isCommunityPostIndexable,
  isCommunityPostPublished,
  normalizePostDetailResponse,
} from "@/lib/community";
import { extractRecordText, isThinContent } from "@/lib/seo/word-count";
import type { CommunityPost } from "@/types/community";

const SITE_URL = "https://totthobox.com";
const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL || "https://admin.totthobox.com";

// Rebuild the sitemap at most daily instead of querying every dataset on every request.
export const revalidate = 86400;

const publicRoutes = [
  "/",
  "/about-us",
  "/authors",
  "/editorial-policy",
  "/corrections-policy",
  "/cookie-policy",
  "/copyright-policy",
  "/contact-us",
  "/community",
  "/community/question",
  "/community/article",
  "/services",
  "/privacy-policy",
  "/terms-of-service",
  "/disclaimer",
  "/bangla/calendar",
  "/bangla/holiday",
  "/bangladesh/introduction",
  "/bangladesh/history",
  "/bangladesh/tourism",
  "/bangladesh/establishment",
  "/bangladesh/public-figure",
  "/international/all-country",
  "/international/world-clock",
  "/international/crypto-forex",
  "/international/calling-codes",
  "/islam/basic",
  "/islam/dowan",
  "/converter/adarshalipi",
  "/converter/area",
  "/converter/currency",
  "/converter/data",
  "/converter/document",
  "/converter/energy",
  "/converter/file-data",
  "/converter/image",
  "/converter/land",
  "/converter/length",
  "/converter/media",
  "/converter/number-to-word",
  "/converter/speed",
  "/converter/temperature",
  "/converter/time",
  "/converter/volume",
  "/converter/weight",
  "/pdf-editor",
  "/tools/age-calculator",
  "/tools/ai-content-checker",
  "/tools/image-resizer",
  "/tools/percentage-calculator",
  "/tools/qrcode-generator",
  "/tools/word-and-character-counter",
  "/tools/writing-practice",
  "/tools/zodiac-calculator",
  "/tools/internet-speed-test",
  "/tools/tax-vat-calculator",
  "/tools/password-generator",
  "/signs/all",
  "/signs/emergency",
  "/signs/trafik-sain",
  "/signs/agun",
  "/contact/police",
  "/contact/fire-service",
];

function hasIndexableContent(item: unknown): boolean {
  return !isThinContent(extractRecordText(item), 300);
}

function hasIndexableDowaContent(item: unknown): boolean {
  return !isThinContent(
    extractRecordText(item, [
      "bangla_name",
      "arabic_text",
      "bangla_text",
      "bangla_meaning",
      "bangla_fojilot",
    ]),
    300,
  );
}

function hasIndexableSignContent(item: unknown): boolean {
  return !isThinContent(
    extractRecordText(item, ["name", "description_plain", "description"]),
    300,
  );
}

type SitemapSignEntry = {
  categorySlug: string;
  slug: string;
  updatedAt?: Date;
};

async function fetchIndexableSigns(
  revalidateSeconds = 86400,
  timeoutMs = 8000,
): Promise<SitemapSignEntry[]> {
  const json = await fetchJsonWithTimeout(
    `${API_BASE}/api/signs/all`,
    revalidateSeconds,
    timeoutMs,
  );
  if (!json) return [];

  const items = extractItems(json);
  const entries: SitemapSignEntry[] = [];
  const seen = new Set<string>();

  for (const item of items) {
    if (!isRecord(item) || !hasIndexableSignContent(item)) continue;
    const slug = typeof item.slug === "string" ? item.slug.trim() : "";
    const cat = isRecord(item.category) && typeof item.category.slug === "string"
      ? item.category.slug.trim()
      : "";
    if (!slug || !cat) continue;
    const key = `${cat}/${slug}`;
    if (!seen.has(key)) {
      seen.add(key);
      entries.push({ categorySlug: cat, slug, updatedAt: parseRecordDate(item) });
    }
  }

  return entries;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function extractItems(json: unknown): unknown[] {
  if (Array.isArray(json)) return json;
  if (!isRecord(json)) return [];

  if (Array.isArray(json.data)) return json.data;
  if (Array.isArray(json.items)) return json.items;

  if (isRecord(json.data)) {
    if (Array.isArray(json.data.items)) return json.data.items;
    if (Array.isArray(json.data.data)) return json.data.data;

    return Object.values(json.data).flatMap((value) =>
      Array.isArray(value) ? value : [],
    );
  }

  return [];
}

function hasMorePages(json: unknown): boolean {
  if (!isRecord(json) || !isRecord(json.meta)) return false;

  if (typeof json.meta.has_more === "boolean") {
    return json.meta.has_more;
  }

  if (
    typeof json.meta.current_page === "number" &&
    typeof json.meta.last_page === "number"
  ) {
    return json.meta.current_page < json.meta.last_page;
  }

  return false;
}

function parseRecordDate(item: Record<string, unknown>): Date | undefined {
  const rawDate =
    typeof item.updated_at === "string"
      ? item.updated_at
      : typeof item.published_at === "string"
        ? item.published_at
        : typeof item.created_at === "string"
          ? item.created_at
          : null;

  if (!rawDate) return undefined;
  const parsed = new Date(rawDate);
  return isNaN(parsed.getTime()) ? undefined : parsed;
}

async function fetchJsonWithTimeout(
  url: string,
  revalidateSeconds: number,
  timeoutMs: number,
): Promise<unknown | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, {
      next: { revalidate: revalidateSeconds },
      signal: controller.signal,
      headers: { Accept: "application/json" },
    });
    if (!response.ok) return null;
    return await response.json();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

type SitemapSlugEntry = {
  slug: string;
  updatedAt?: Date;
};

async function fetchSlugs(
  endpoint: string,
  options: {
    includeItem?: (item: unknown) => boolean;
    revalidateSeconds?: number;
    maxPages?: number;
    timeoutMs?: number;
  } = {},
): Promise<SitemapSlugEntry[]> {
  const {
    includeItem,
    revalidateSeconds = 86400,
    maxPages = 20,
    timeoutMs = 8000,
  } = options;
  const entries: SitemapSlugEntry[] = [];
  const seen = new Set<string>();
  const perPage = 50;

  for (let page = 1; page <= maxPages; page += 1) {
    const separator = endpoint.includes("?") ? "&" : "?";
    const json = await fetchJsonWithTimeout(
      `${API_BASE}${endpoint}${separator}per_page=${perPage}&page=${page}`,
      revalidateSeconds,
      timeoutMs,
    );
    if (!json) break;

    const source = extractItems(json);

    for (const item of source) {
      if (!isRecord(item)) continue;

      const slug = typeof item.slug === "string" ? item.slug.trim() : "";
      if (!slug || (includeItem && !includeItem(item))) continue;

      if (!seen.has(slug)) {
        seen.add(slug);
        entries.push({ slug, updatedAt: parseRecordDate(item) });
      }
    }

    if (source.length === 0 || !hasMorePages(json)) break;
  }

  return entries;
}

/**
 * Community list endpoint omits full `body` (returns truncated `excerpt`),
 * so verify each published post against its full body/answers before emitting.
 */
async function fetchIndexableCommunityPosts(
  revalidateSeconds = 86400,
  maxPages = 20,
  timeoutMs = 8000,
): Promise<SitemapSlugEntry[]> {
  const candidates: Array<{ item: Record<string, unknown>; slug: string }> = [];
  const seen = new Set<string>();
  const perPage = 50;

  for (let page = 1; page <= maxPages; page += 1) {
    const json = await fetchJsonWithTimeout(
      `${API_BASE}/api/community/posts?per_page=${perPage}&page=${page}`,
      revalidateSeconds,
      timeoutMs,
    );
    if (!json) break;

    const source = extractItems(json);
    for (const item of source) {
      if (!isRecord(item) || !isCommunityPostPublished(item)) continue;
      const slug = typeof item.slug === "string" ? item.slug.trim() : "";
      if (!slug || seen.has(slug)) continue;
      seen.add(slug);
      candidates.push({ item, slug });
    }

    if (source.length === 0 || !hasMorePages(json)) break;
  }

  const entries: SitemapSlugEntry[] = [];
  const BATCH_SIZE = 5;

  for (let i = 0; i < candidates.length; i += BATCH_SIZE) {
    const batch = candidates.slice(i, i + BATCH_SIZE);
    const resolved = await Promise.all(
      batch.map(async ({ item, slug }) => {
        if (typeof item.body === "string" && item.body.trim().length > 0) {
          const post = item as unknown as CommunityPost;
          if (!isCommunityPostIndexable(post)) return null;
          return { slug, updatedAt: parseRecordDate(item) };
        }

        const detailJson = await fetchJsonWithTimeout(
          `${API_BASE}/api/community/posts/${encodeURIComponent(slug)}`,
          revalidateSeconds,
          5000,
        );
        const detail = normalizePostDetailResponse(detailJson);
        if (!detail || !isCommunityPostIndexable(detail)) return null;

        return {
          slug: detail.slug || slug,
          updatedAt:
            parseRecordDate(detail as unknown as Record<string, unknown>) ??
            parseRecordDate(item),
        };
      }),
    );

    for (const entry of resolved) {
      if (entry) entries.push(entry);
    }
  }

  return entries;
}

/**
 * People list endpoint omits full `bio` / `histories`,
 * so verify each person against their detail record before emitting.
 */
async function fetchIndexablePeople(
  revalidateSeconds = 86400,
  maxPages = 20,
  timeoutMs = 8000,
): Promise<SitemapSlugEntry[]> {
  const candidates: Array<{ item: Record<string, unknown>; slug: string }> = [];
  const seen = new Set<string>();
  const perPage = 50;

  for (let page = 1; page <= maxPages; page += 1) {
    const json = await fetchJsonWithTimeout(
      `${API_BASE}/api/people?per_page=${perPage}&page=${page}`,
      revalidateSeconds,
      timeoutMs,
    );
    if (!json) break;

    const source = extractItems(json);
    for (const item of source) {
      if (!isRecord(item)) continue;
      const slug = typeof item.slug === "string" ? item.slug.trim() : "";
      if (!slug || seen.has(slug)) continue;
      seen.add(slug);
      candidates.push({ item, slug });
    }

    if (source.length === 0 || !hasMorePages(json)) break;
  }

  const entries: SitemapSlugEntry[] = [];
  const BATCH_SIZE = 5;

  for (let i = 0; i < candidates.length; i += BATCH_SIZE) {
    const batch = candidates.slice(i, i + BATCH_SIZE);
    const resolved = await Promise.all(
      batch.map(async ({ item, slug }) => {
        const detailJson = await fetchJsonWithTimeout(
          `${API_BASE}/api/people/${encodeURIComponent(slug)}`,
          revalidateSeconds,
          5000,
        );
        const person =
          isRecord(detailJson) && isRecord(detailJson.data)
            ? detailJson.data
            : null;
        if (!person) return null;

        const historiesText = Array.isArray(person.histories)
          ? person.histories
              .map((h) => (isRecord(h) && typeof h.title === "string" ? h.title : ""))
              .join(" ")
          : "";
        const personText =
          extractRecordText(person, ["name", "bio"]) + " " + historiesText;

        if (isThinContent(personText, 300)) return null;

        return {
          slug: typeof person.slug === "string" && person.slug.trim() ? person.slug.trim() : slug,
          updatedAt: parseRecordDate(person) ?? parseRecordDate(item),
        };
      }),
    );

    for (const entry of resolved) {
      if (entry) entries.push(entry);
    }
  }

  return entries;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticEntries = publicRoutes.map((path) => ({
    url: `${SITE_URL}${path}`,
    changeFrequency: path === "/" ? ("daily" as const) : ("weekly" as const),
    priority: path === "/" ? 1 : 0.7,
  }));

  const [
    countries,
    holidays,
    introductions,
    histories,
    tourism,
    establishments,
    islamBasic,
    islamDowa,
    people,
    signs,
    communityPosts,
  ] = await Promise.all([
    getAllCountries(),
    fetchSlugs("/api/holidays", { includeItem: hasIndexableContent }),
    fetchSlugs("/api/intro-bd", { includeItem: hasIndexableContent }),
    fetchSlugs("/api/history-bd", { includeItem: hasIndexableContent }),
    fetchSlugs("/api/tourism-bd", { includeItem: hasIndexableContent }),
    fetchSlugs("/api/establishment-bd", { includeItem: hasIndexableContent }),
    fetchSlugs("/api/islam/basic", { includeItem: hasIndexableContent }),
    fetchSlugs("/api/islam/dowan", { includeItem: hasIndexableDowaContent }),
    fetchIndexablePeople(),
    fetchIndexableSigns(),
    fetchIndexableCommunityPosts(),
  ]);

  const indexableCountries = countries.filter((country) =>
    isIndexableCountrySlug(country.slug),
  );
  const canonicalTourism = tourism.filter(
    (item) => !isNonCanonicalTourismSlug(item.slug),
  );

  const dynamicEntries: MetadataRoute.Sitemap = [
    ...indexableCountries.map((country) => ({
      url: `${SITE_URL}/international/country/${encodeURIComponent(country.slug)}`,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    ...holidays.map((item) => ({
      url: `${SITE_URL}/bangla/holiday/${encodeURIComponent(item.slug)}`,
      lastModified: item.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    ...introductions.map((item) => ({
      url: `${SITE_URL}/bangladesh/introduction/${encodeURIComponent(item.slug)}`,
      lastModified: item.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    ...histories.map((item) => ({
      url: `${SITE_URL}/bangladesh/history/${encodeURIComponent(item.slug)}`,
      lastModified: item.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    ...canonicalTourism.map((item) => ({
      url: `${SITE_URL}/bangladesh/tourism/${encodeURIComponent(item.slug)}`,
      lastModified: item.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    ...establishments.map((item) => ({
      url: `${SITE_URL}/bangladesh/establishment/${encodeURIComponent(item.slug)}`,
      lastModified: item.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.5,
    })),
    ...islamBasic.map((item) => ({
      url: `${SITE_URL}/islam/basic/${encodeURIComponent(item.slug)}`,
      lastModified: item.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    ...islamDowa.map((item) => ({
      url: `${SITE_URL}/islam/dowan/${encodeURIComponent(item.slug)}`,
      lastModified: item.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    ...people.map((item) => ({
      url: `${SITE_URL}/bangladesh/public-figure/${encodeURIComponent(item.slug)}`,
      lastModified: item.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.5,
    })),
    ...signs.map((item) => ({
      url: `${SITE_URL}/signs/${encodeURIComponent(item.categorySlug)}/${encodeURIComponent(item.slug)}`,
      lastModified: item.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.5,
    })),
    ...communityPosts.map((item) => ({
      url: `${SITE_URL}/community/${encodeURIComponent(item.slug)}`,
      lastModified: item.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
  ];

  const unique = new Map(
    [...staticEntries, ...dynamicEntries].map((entry) => [entry.url, entry]),
  );

  return [...unique.values()];
}
