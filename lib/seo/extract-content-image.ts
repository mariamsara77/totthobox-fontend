import { API_BASE_URL } from "@/lib/config/api";
import { extractImagesFromHtml, toAbsoluteImageUrl } from "@/lib/seo/image-seo";

const STRUCTURED_IMAGE_FIELDS = [
  "thumbnail",
  "image",
  "image_url",
  "cover_image",
  "featured_image",
  "first_media_url",
  "_search_image",
] as const;

const HTML_CONTENT_FIELDS = [
  "description",
  "long_description",
  "content",
  "details",
  "body",
  "how_to_go",
  "bio",
  "_search_description",
] as const;

function normalizeCandidateUrl(raw: unknown, baseOrigin = API_BASE_URL): string | null {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  // Reject data URIs, SVG icons, and obvious tracking pixels
  if (/^(?:data:|blob:|javascript:|about:|#)/i.test(trimmed)) return null;
  if (/\.svg(?:\?|$)/i.test(trimmed)) return null;
  if (/(?:pixel|tracker|tracking|spacer|1x1|favicon)/i.test(trimmed)) return null;

  // Normalize bare "storage/..." paths to "/storage/..."
  const normalized = /^storage\//i.test(trimmed) ? `/${trimmed}` : trimmed;
  return toAbsoluteImageUrl(normalized, baseOrigin);
}

/**
 * Extracts the best available image URL from a content record:
 * 1. Structured image fields (`thumbnail`, `image`, `image_url`, `cover_image`, `featured_image`, `media[0]`)
 * 2. First valid `<img src="...">` inside HTML rich-text fields (`description`, `long_description`, `content`, `details`, `body`, etc.)
 * 3. Normalizes relative API paths (e.g., `/storage/...` or `storage/...`) to absolute URLs.
 */
export function extractContentImage(
  record: unknown,
  baseOrigin = API_BASE_URL,
): string | null {
  if (!record || typeof record !== "object") return null;
  const data = record as Record<string, unknown>;

  // 1. Check structured single fields
  for (const field of STRUCTURED_IMAGE_FIELDS) {
    const abs = normalizeCandidateUrl(data[field], baseOrigin);
    if (abs) return abs;
  }

  // Check media[] array if present
  if (Array.isArray(data.media) && data.media.length > 0) {
    const first = data.media[0];
    if (typeof first === "string") {
      const abs = normalizeCandidateUrl(first, baseOrigin);
      if (abs) return abs;
    } else if (first && typeof first === "object") {
      const mediaObj = first as Record<string, unknown>;
      for (const key of ["url", "original_url", "thumbnail", "src"]) {
        const abs = normalizeCandidateUrl(mediaObj[key], baseOrigin);
        if (abs) return abs;
      }
    }
  }

  // 2. Fallback: extract first valid <img src="..."> from rich-text HTML fields
  for (const field of HTML_CONTENT_FIELDS) {
    const html = data[field];
    if (typeof html !== "string" || !html.includes("<img")) continue;
    const extracted = extractImagesFromHtml(html, baseOrigin);
    for (const img of extracted) {
      const abs = normalizeCandidateUrl(img.src, baseOrigin);
      if (abs) return abs;
    }
  }

  return null;
}
