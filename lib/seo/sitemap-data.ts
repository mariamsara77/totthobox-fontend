import { getAllCountries } from "@/lib/countries";
import { isIndexableCountrySlug } from "@/config/indexable-countries";
import { isNonCanonicalTourismSlug } from "@/config/duplicate-landmarks";
import { TAX_RATES_CONFIG } from "@/config/tax-rates";
import { API_BASE_URL } from "@/lib/config/api";
import {
  isCommunityPostIndexable,
  isCommunityPostPublished,
  normalizePostDetailResponse,
} from "@/lib/community";
import {
  DOWA_CONTENT_FIELDS,
  isDowaIndexable,
  isPersonIndexable,
  isRecordIndexable,
  isSignIndexable,
} from "@/lib/seo/word-count";
import {
  extractImagesFromHtml,
  toAbsoluteImageUrl,
} from "@/lib/seo/image-seo";
import type { CommunityPost } from "@/types/community";

export const SITE_URL = "https://totthobox.com";
const API_BASE = API_BASE_URL;
const DEFAULT_MAX_PAGES = 100;
const SITEMAP_FETCH_RETRIES = 2;

export const SITEMAP_TYPES = [
  "static",
  "tools",
  "converters",
  "bangladesh",
  "international",
  "holidays",
  "islam",
  "signs",
  "contact",
  "community",
  "people",
] as const;

export type SitemapType = (typeof SITEMAP_TYPES)[number];

export interface SitemapImageEntry {
  url: string;
  alt?: string;
}

export interface SitemapUrlEntry {
  url: string;
  lastModified?: Date;
  changeFrequency?: "daily" | "weekly" | "monthly";
  priority?: number;
  images?: SitemapImageEntry[];
}

const STATIC_ROUTES = [
  "/",
  "/about-us",
  "/authors",
  "/editorial-policy",
  "/corrections-policy",
  "/cookie-policy",
  "/copyright-policy",
  "/contact-us",
  "/services",
  "/privacy-policy",
  "/terms-of-service",
  "/disclaimer",
  "/pdf-editor",
];

const TOOL_ROUTES = [
  "/tools/age-calculator",
  "/tools/ai-content-checker",
  "/tools/image-resizer",
  "/tools/percentage-calculator",
  "/tools/qrcode-generator",
  "/tools/word-and-character-counter",
  "/tools/writing-practice",
  "/tools/zodiac-calculator",
  "/tools/internet-speed-test",
  ...(TAX_RATES_CONFIG.verified ? ["/tools/tax-vat-calculator"] : []),
  "/tools/password-generator",
];

const CONVERTER_ROUTES = [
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
];

const CONTACT_ROUTES = ["/contact/police", "/contact/fire-service"];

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
    return Object.values(json.data).flatMap((v) => (Array.isArray(v) ? v : []));
  }
  return [];
}

function hasMorePages(json: unknown): boolean {
  if (!isRecord(json) || !isRecord(json.meta)) return false;
  if (typeof json.meta.has_more === "boolean") return json.meta.has_more;
  if (typeof json.meta.current_page === "number" && typeof json.meta.last_page === "number") {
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

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchJsonWithTimeout(
  url: string,
  revalidateSeconds = 86400,
  timeoutMs = 8000,
  options: { allowNotFound?: boolean } = {},
): Promise<unknown | null> {
  const { allowNotFound = false } = options;
  let lastError: unknown;

  for (let attempt = 0; attempt <= SITEMAP_FETCH_RETRIES; attempt += 1) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(url, {
        next: { revalidate: revalidateSeconds },
        signal: controller.signal,
        headers: { Accept: "application/json" },
      });

      if (res.status === 404 && allowNotFound) {
        return null;
      }

      if (!res.ok) {
        const error = new Error(
          `[sitemap] HTTP ${res.status} when fetching: ${url}`,
        );
        const retryable =
          res.status === 429 || (res.status >= 500 && res.status <= 599);
        if (retryable && attempt < SITEMAP_FETCH_RETRIES) {
          lastError = error;
          await sleep(300 * (attempt + 1));
          continue;
        }
        throw error;
      }

      return await res.json();
    } catch (err) {
      lastError = err;
      if (attempt < SITEMAP_FETCH_RETRIES) {
        await sleep(300 * (attempt + 1));
        continue;
      }
      throw err instanceof Error
        ? err
        : new Error(`[sitemap] Failed to fetch: ${url}`);
    } finally {
      clearTimeout(timer);
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error(`[sitemap] Failed after retries: ${url}`);
}

function hasIndexableContent(item: unknown): boolean {
  return isRecordIndexable(item);
}

function hasIndexableDowaContent(item: unknown): boolean {
  return isDowaIndexable(item);
}

function hasIndexableSignContent(item: unknown): boolean {
  return isSignIndexable(item);
}

function hasAllDowaFields(item: Record<string, unknown>): boolean {
  return DOWA_CONTENT_FIELDS.every(
    (field) => field === "bangla_name" || typeof item[field] === "string",
  );
}

function extractSitemapImages(item: Record<string, unknown>): SitemapImageEntry[] {
  const images: SitemapImageEntry[] = [];
  const seen = new Set<string>();
  const altFallback =
    (typeof item.title === "string" && item.title.trim()) ||
    (typeof item.name === "string" && item.name.trim()) ||
    (typeof item.bangla_name === "string" && item.bangla_name.trim()) ||
    undefined;

  const htmlFields = [
    item.description,
    item.details,
    item.body,
    item.content,
    item.bio,
  ];
  for (const field of htmlFields) {
    if (typeof field === "string" && field.includes("<img")) {
      for (const img of extractImagesFromHtml(field)) {
        if (!seen.has(img.src)) {
          seen.add(img.src);
          images.push({ url: img.src, alt: img.alt || altFallback });
        }
      }
    }
  }

  for (const raw of [item.image_url, item.first_media_url]) {
    if (typeof raw === "string") {
      const abs = toAbsoluteImageUrl(raw);
      if (abs && !seen.has(abs)) {
        seen.add(abs);
        images.push({ url: abs, alt: altFallback });
      }
    }
  }

  return images.slice(0, 5);
}

interface SlugEntry {
  slug: string;
  updatedAt?: Date;
  images?: SitemapImageEntry[];
}

async function fetchSlugs(
  endpoint: string,
  includeItem?: (item: unknown) => boolean,
  maxPages = DEFAULT_MAX_PAGES,
): Promise<SlugEntry[]> {
  const entries: SlugEntry[] = [];
  const seen = new Set<string>();
  for (let page = 1; page <= maxPages; page += 1) {
    const sep = endpoint.includes("?") ? "&" : "?";
    const json = await fetchJsonWithTimeout(
      `${API_BASE}${endpoint}${sep}per_page=50&page=${page}`,
    );
    const source = extractItems(json);
    for (const item of source) {
      if (!isRecord(item)) continue;
      const slug = typeof item.slug === "string" ? item.slug.trim() : "";
      if (!slug || (includeItem && !includeItem(item))) continue;
      if (!seen.has(slug)) {
        seen.add(slug);
        const images = extractSitemapImages(item);
        entries.push({
          slug,
          updatedAt: parseRecordDate(item),
          ...(images.length > 0 ? { images } : {}),
        });
      }
    }
    if (source.length === 0 || !hasMorePages(json)) break;
    if (page === maxPages && hasMorePages(json)) {
      console.warn(
        `[sitemap] Reached maxPages=${maxPages} for ${endpoint}; some URLs may be truncated.`,
      );
    }
  }
  return entries;
}

async function fetchIndexableDowa(
  maxPages = DEFAULT_MAX_PAGES,
): Promise<SlugEntry[]> {
  const candidates: Array<{ item: Record<string, unknown>; slug: string }> = [];
  const seen = new Set<string>();
  for (let page = 1; page <= maxPages; page += 1) {
    const json = await fetchJsonWithTimeout(
      `${API_BASE}/api/islam/dowan?per_page=50&page=${page}`,
    );
    const source = extractItems(json);
    for (const item of source) {
      if (!isRecord(item)) continue;
      const slug = typeof item.slug === "string" ? item.slug.trim() : "";
      if (!slug || seen.has(slug)) continue;
      seen.add(slug);
      candidates.push({ item, slug });
    }
    if (source.length === 0 || !hasMorePages(json)) break;
    if (page === maxPages && hasMorePages(json)) {
      console.warn(
        `[sitemap] Reached maxPages=${maxPages} for /api/islam/dowan; some URLs may be truncated.`,
      );
    }
  }

  const entries: SlugEntry[] = [];
  for (let i = 0; i < candidates.length; i += 5) {
    const batch = candidates.slice(i, i + 5);
    const resolved = await Promise.all(
      batch.map(async ({ item, slug }) => {
        if (hasAllDowaFields(item)) {
          if (!hasIndexableDowaContent(item)) return null;
          const images = extractSitemapImages(item);
          return {
            slug,
            updatedAt: parseRecordDate(item),
            ...(images.length > 0 ? { images } : {}),
          };
        }
        const detailJson = await fetchJsonWithTimeout(
          `${API_BASE}/api/islam/dowan/${encodeURIComponent(slug)}`,
          86400,
          5000,
          { allowNotFound: true },
        );
        const detailData =
          isRecord(detailJson) && isRecord(detailJson.data)
            ? detailJson.data
            : null;
        const detailItem =
          detailData && isRecord(detailData.item) ? detailData.item : null;
        if (!detailItem || !hasIndexableDowaContent(detailItem)) return null;
        const images = extractSitemapImages(detailItem);
        return {
          slug:
            typeof detailItem.slug === "string" && detailItem.slug.trim()
              ? detailItem.slug.trim()
              : slug,
          updatedAt: parseRecordDate(detailItem) ?? parseRecordDate(item),
          ...(images.length > 0 ? { images } : {}),
        };
      }),
    );
    for (const e of resolved) if (e) entries.push(e);
  }
  return entries;
}

async function fetchIndexablePeople(): Promise<SlugEntry[]> {
  const candidates = await fetchSlugs("/api/people");
  const entries: SlugEntry[] = [];
  for (let i = 0; i < candidates.length; i += 5) {
    const batch = candidates.slice(i, i + 5);
    const resolved = await Promise.all(
      batch.map(async ({ slug, updatedAt }) => {
        const json = await fetchJsonWithTimeout(
          `${API_BASE}/api/people/${encodeURIComponent(slug)}`,
          86400,
          5000,
          { allowNotFound: true },
        );
        const person = isRecord(json) && isRecord(json.data) ? json.data : null;
        if (!person || !isPersonIndexable(person)) return null;
        const images = extractSitemapImages(person);
        return {
          slug,
          updatedAt: parseRecordDate(person) ?? updatedAt,
          ...(images.length > 0 ? { images } : {}),
        };
      }),
    );
    for (const e of resolved) if (e) entries.push(e);
  }
  return entries;
}

async function fetchIndexableCommunityPosts(
  maxPages = DEFAULT_MAX_PAGES,
): Promise<SlugEntry[]> {
  const candidates: Array<{ item: Record<string, unknown>; slug: string }> = [];
  const seen = new Set<string>();
  for (let page = 1; page <= maxPages; page += 1) {
    const json = await fetchJsonWithTimeout(
      `${API_BASE}/api/community/posts?per_page=50&page=${page}`,
    );
    const source = extractItems(json);
    for (const item of source) {
      if (!isRecord(item) || !isCommunityPostPublished(item)) continue;
      const slug = typeof item.slug === "string" ? item.slug.trim() : "";
      if (!slug || seen.has(slug)) continue;
      seen.add(slug);
      candidates.push({ item, slug });
    }
    if (source.length === 0 || !hasMorePages(json)) break;
    if (page === maxPages && hasMorePages(json)) {
      console.warn(
        `[sitemap] Reached maxPages=${maxPages} for /api/community/posts; some URLs may be truncated.`,
      );
    }
  }

  const entries: SlugEntry[] = [];
  for (let i = 0; i < candidates.length; i += 5) {
    const batch = candidates.slice(i, i + 5);
    const resolved = await Promise.all(
      batch.map(async ({ item, slug }) => {
        if (typeof item.body === "string" && item.body.trim().length > 0) {
          if (!isCommunityPostIndexable(item as unknown as CommunityPost)) return null;
          const images = extractSitemapImages(item);
          return {
            slug,
            updatedAt: parseRecordDate(item),
            ...(images.length > 0 ? { images } : {}),
          };
        }
        const detailJson = await fetchJsonWithTimeout(
          `${API_BASE}/api/community/posts/${encodeURIComponent(slug)}`,
          86400,
          5000,
          { allowNotFound: true },
        );
        const detail = normalizePostDetailResponse(detailJson);
        if (!detail || !isCommunityPostIndexable(detail)) return null;
        const images = extractSitemapImages(detail as unknown as Record<string, unknown>);
        return {
          slug: detail.slug || slug,
          updatedAt: parseRecordDate(detail as unknown as Record<string, unknown>) ?? parseRecordDate(item),
          ...(images.length > 0 ? { images } : {}),
        };
      }),
    );
    for (const e of resolved) if (e) entries.push(e);
  }
  return entries;
}

export async function getSitemapEntries(type: SitemapType): Promise<SitemapUrlEntry[]> {
  switch (type) {
    case "static":
      return STATIC_ROUTES.map((p) => ({
        url: `${SITE_URL}${p}`,
        changeFrequency: p === "/" ? "daily" : "weekly",
        priority: p === "/" ? 1 : 0.7,
      }));
    case "tools":
      return TOOL_ROUTES.map((p) => ({ url: `${SITE_URL}${p}`, changeFrequency: "weekly", priority: 0.7 }));
    case "converters":
      return CONVERTER_ROUTES.map((p) => ({ url: `${SITE_URL}${p}`, changeFrequency: "weekly", priority: 0.7 }));
    case "contact":
      return CONTACT_ROUTES.map((p) => ({ url: `${SITE_URL}${p}`, changeFrequency: "weekly", priority: 0.7 }));
    case "bangladesh": {
      const [intros, histories, tourism, establishments] = await Promise.all([
        fetchSlugs("/api/intro-bd", hasIndexableContent),
        fetchSlugs("/api/history-bd", hasIndexableContent),
        fetchSlugs("/api/tourism-bd", hasIndexableContent),
        fetchSlugs("/api/establishment-bd", hasIndexableContent),
      ]);
      const latestBdDate = [
        ...intros,
        ...histories,
        ...tourism,
        ...establishments,
      ]
        .map((i) => i.updatedAt)
        .filter((d): d is Date => d instanceof Date && !Number.isNaN(d.getTime()))
        .sort((a, b) => a.getTime() - b.getTime())
        .pop();
      return [
        {
          url: `${SITE_URL}/bangladesh`,
          ...(latestBdDate ? { lastModified: latestBdDate } : {}),
          changeFrequency: "weekly" as const,
          priority: 0.85,
        },
        ...[
          "/bangladesh/introduction",
          "/bangladesh/history",
          "/bangladesh/tourism",
          "/bangladesh/establishment",
        ].map((p) => ({ url: `${SITE_URL}${p}`, changeFrequency: "weekly" as const, priority: 0.7 })),
        ...intros.map((i) => ({ url: `${SITE_URL}/bangladesh/introduction/${encodeURIComponent(i.slug)}`, lastModified: i.updatedAt, changeFrequency: "monthly" as const, priority: 0.6, ...(i.images ? { images: i.images } : {}) })),
        ...histories.map((i) => ({ url: `${SITE_URL}/bangladesh/history/${encodeURIComponent(i.slug)}`, lastModified: i.updatedAt, changeFrequency: "monthly" as const, priority: 0.6, ...(i.images ? { images: i.images } : {}) })),
        ...tourism
          .filter((i) => !isNonCanonicalTourismSlug(i.slug))
          .map((i) => ({ url: `${SITE_URL}/bangladesh/tourism/${encodeURIComponent(i.slug)}`, lastModified: i.updatedAt, changeFrequency: "monthly" as const, priority: 0.6, ...(i.images ? { images: i.images } : {}) })),
        ...establishments.map((i) => ({ url: `${SITE_URL}/bangladesh/establishment/${encodeURIComponent(i.slug)}`, lastModified: i.updatedAt, changeFrequency: "monthly" as const, priority: 0.5, ...(i.images ? { images: i.images } : {}) })),
      ];
    }
    case "international": {
      const countries = await getAllCountries();
      return [
        ...[
          "/international/all-country",
          "/international/world-clock",
          "/international/crypto-forex",
          "/international/calling-codes",
        ].map((p) => ({ url: `${SITE_URL}${p}`, changeFrequency: "weekly" as const, priority: 0.7 })),
        ...countries
          .filter((c) => isIndexableCountrySlug(c.slug))
          .map((c) => ({
            url: `${SITE_URL}/international/country/${encodeURIComponent(c.slug)}`,
            changeFrequency: "monthly" as const,
            priority: 0.6,
          })),
      ];
    }
    case "holidays": {
      const holidays = await fetchSlugs("/api/holidays", hasIndexableContent);
      return [
        { url: `${SITE_URL}/bangla/calendar`, changeFrequency: "weekly", priority: 0.7 },
        { url: `${SITE_URL}/bangla/holiday`, changeFrequency: "weekly", priority: 0.7 },
        ...holidays.map((i) => ({
          url: `${SITE_URL}/bangla/holiday/${encodeURIComponent(i.slug)}`,
          lastModified: i.updatedAt,
          changeFrequency: "monthly" as const,
          priority: 0.6,
          ...(i.images ? { images: i.images } : {}),
        })),
      ];
    }
    case "islam": {
      const [basic, dowan] = await Promise.all([
        fetchSlugs("/api/islam/basic", hasIndexableContent),
        fetchIndexableDowa(),
      ]);
      return [
        { url: `${SITE_URL}/islam/basic`, changeFrequency: "weekly", priority: 0.7 },
        { url: `${SITE_URL}/islam/dowan`, changeFrequency: "weekly", priority: 0.7 },
        ...basic.map((i) => ({ url: `${SITE_URL}/islam/basic/${encodeURIComponent(i.slug)}`, lastModified: i.updatedAt, changeFrequency: "monthly" as const, priority: 0.6, ...(i.images ? { images: i.images } : {}) })),
        ...dowan.map((i) => ({ url: `${SITE_URL}/islam/dowan/${encodeURIComponent(i.slug)}`, lastModified: i.updatedAt, changeFrequency: "monthly" as const, priority: 0.6, ...(i.images ? { images: i.images } : {}) })),
      ];
    }
    case "signs": {
      const json = await fetchJsonWithTimeout(`${API_BASE}/api/signs/all`);
      const items = extractItems(json);
      const signEntries: SitemapUrlEntry[] = [];
      const seen = new Set<string>();
      for (const item of items) {
        if (!isRecord(item) || !hasIndexableSignContent(item)) continue;
        const slug = typeof item.slug === "string" ? item.slug.trim() : "";
        const cat = isRecord(item.category) && typeof item.category.slug === "string" ? item.category.slug.trim() : "";
        if (!slug || !cat) continue;
        const key = `${cat}/${slug}`;
        if (!seen.has(key)) {
          seen.add(key);
          const images = extractSitemapImages(item);
          signEntries.push({
            url: `${SITE_URL}/signs/${encodeURIComponent(cat)}/${encodeURIComponent(slug)}`,
            lastModified: parseRecordDate(item),
            changeFrequency: "monthly",
            priority: 0.5,
            ...(images.length > 0 ? { images } : {}),
          });
        }
      }
      return [
        ...["/signs/all", "/signs/emergency", "/signs/trafik-sain", "/signs/agun"].map((p) => ({
          url: `${SITE_URL}${p}`,
          changeFrequency: "weekly" as const,
          priority: 0.7,
        })),
        ...signEntries,
      ];
    }
    case "community": {
      const posts = await fetchIndexableCommunityPosts();
      return [
        ...["/community", "/community/question", "/community/article", "/community/guidelines"].map((p) => ({
          url: `${SITE_URL}${p}`,
          changeFrequency: "weekly" as const,
          priority: 0.7,
        })),
        ...posts.map((i) => ({
          url: `${SITE_URL}/community/${encodeURIComponent(i.slug)}`,
          lastModified: i.updatedAt,
          changeFrequency: "weekly" as const,
          priority: 0.6,
          ...(i.images ? { images: i.images } : {}),
        })),
      ];
    }
    case "people": {
      const people = await fetchIndexablePeople();
      return [
        { url: `${SITE_URL}/bangladesh/public-figure`, changeFrequency: "weekly", priority: 0.7 },
        ...people.map((i) => ({
          url: `${SITE_URL}/bangladesh/public-figure/${encodeURIComponent(i.slug)}`,
          lastModified: i.updatedAt,
          changeFrequency: "monthly" as const,
          priority: 0.5,
          ...(i.images ? { images: i.images } : {}),
        })),
      ];
    }
  }
}
