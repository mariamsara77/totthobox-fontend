import { API_BASE_URL } from "@/lib/config/api";
import { buildOgImageUrl } from "@/lib/seo/metadata-helpers";

export interface ExtractedImage {
  src: string;
  alt: string;
}

export interface ResolvedPrimaryImage {
  url: string;
  alt: string;
  isFallbackOg: boolean;
}

const SKIP_SRC_PATTERN =
  /^(?:data:|blob:|javascript:|about:|#)/i;

const ICON_HINT_PATTERN =
  /(?:^|\/)(?:favicon|emoji|smiley|sprite|spacer|pixel|tracking|1x1|badge-icon|tiny-icon)(?:[._\-/]|$)|\.(?:ico)$/i;

const MIN_IMAGE_DIMENSION = 60;

function decodeBasicEntities(value: string): string {
  return value
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/\s+/g, " ")
    .trim();
}

function escapeAttr(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function getAttr(tag: string, name: string): string | null {
  const regex = new RegExp(
    `\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s"'=<>` + "`" + `]+))`,
    "i",
  );
  const match = tag.match(regex);
  if (!match) return null;
  return decodeBasicEntities(match[1] ?? match[2] ?? match[3] ?? "");
}

function isTinyDimension(raw: string | null): boolean {
  if (!raw) return false;
  const num = parseFloat(raw);
  return Number.isFinite(num) && num > 0 && num < MIN_IMAGE_DIMENSION;
}

const INVALID_LITERAL_PATTERN = /^(?:null|undefined|none|n\/a|na|nan|false|true|-)$/i;

/**
 * Converts a relative or protocol-relative image URL into an absolute URL.
 * Returns null for `data:`, `blob:`, empty, literal `"null"`/`"undefined"`, or invalid URLs.
 */
export function toAbsoluteImageUrl(
  rawUrl: string | null | undefined,
  baseOrigin = API_BASE_URL,
): string | null {
  if (!rawUrl || typeof rawUrl !== "string") return null;
  const trimmed = rawUrl.trim();
  if (
    !trimmed ||
    INVALID_LITERAL_PATTERN.test(trimmed) ||
    SKIP_SRC_PATTERN.test(trimmed)
  ) {
    return null;
  }

  try {
    if (trimmed.startsWith("//")) {
      return `https:${trimmed}`;
    }
    if (/^https?:\/\//i.test(trimmed)) {
      return new URL(trimmed).toString();
    }
    if (trimmed.startsWith("/")) {
      return new URL(trimmed, baseOrigin).toString();
    }
    // Reject bare relative broken paths (e.g. "photo.jpg" without leading slash or protocol)
    return null;
  } catch {
    return null;
  }
}

/**
 * Extracts usable content images (`src` and `alt`) from editor HTML.
 * Filters out `data:` URIs, tiny icons, and resolves relative URLs to absolute.
 */
export function extractImagesFromHtml(
  html: string | null | undefined,
  baseOrigin = API_BASE_URL,
): ExtractedImage[] {
  if (!html || typeof html !== "string") return [];

  const images: ExtractedImage[] = [];
  const seen = new Set<string>();
  const imgRegex = /<img\b[^>]*>/gi;
  let match: RegExpExecArray | null;

  while ((match = imgRegex.exec(html)) !== null) {
    const tag = match[0];
    const rawSrc = getAttr(tag, "src");
    if (!rawSrc || SKIP_SRC_PATTERN.test(rawSrc)) continue;
    if (ICON_HINT_PATTERN.test(rawSrc)) continue;

    const width = getAttr(tag, "width");
    const height = getAttr(tag, "height");
    if (isTinyDimension(width) || isTinyDimension(height)) continue;

    const absoluteSrc = toAbsoluteImageUrl(rawSrc, baseOrigin);
    if (!absoluteSrc || seen.has(absoluteSrc)) continue;

    seen.add(absoluteSrc);
    const alt = getAttr(tag, "alt") || "";
    images.push({ src: absoluteSrc, alt });
  }

  return images;
}

/**
 * Resolves the primary SEO & card image using priority order:
 * 1. `image_url` / `first_media_url`
 * 2. First valid image from description HTML
 * 3. Dynamic `/api/og` fallback
 */
export function resolvePrimaryImage(options: {
  html?: string | null;
  imageUrl?: string | null;
  firstMediaUrl?: string | null;
  title: string;
  section?: string;
  baseOrigin?: string;
}): ResolvedPrimaryImage {
  const { html, imageUrl, firstMediaUrl, title, section, baseOrigin } = options;

  const absImageUrl = toAbsoluteImageUrl(imageUrl, baseOrigin);
  if (absImageUrl) {
    return { url: absImageUrl, alt: title, isFallbackOg: false };
  }

  const absFirstMediaUrl = toAbsoluteImageUrl(firstMediaUrl, baseOrigin);
  if (absFirstMediaUrl) {
    return { url: absFirstMediaUrl, alt: title, isFallbackOg: false };
  }

  const htmlImages = extractImagesFromHtml(html, baseOrigin);
  if (htmlImages.length > 0) {
    return {
      url: htmlImages[0].src,
      alt: htmlImages[0].alt || title,
      isFallbackOg: false,
    };
  }

  return {
    url: buildOgImageUrl(title, section),
    alt: title,
    isFallbackOg: true,
  };
}

/**
 * Enhances body HTML `<img>` tags with:
 * - `alt` fallback
 * - `loading="lazy"` and `decoding="async"`
 * - `max-width: 100%; height: auto;`
 * - absolute `src` for relative paths
 */
export function enhanceHtmlImages(
  html: string | null | undefined,
  fallbackAlt: string,
  baseOrigin = API_BASE_URL,
): string {
  if (!html || typeof html !== "string") return "";
  const safeAlt = escapeAttr(fallbackAlt || "ছবি");

  return html.replace(/<img\b([^>]*?)(\s*\/?)>/gi, (_full, attrs: string, selfClose: string) => {
    let updated = attrs;

    const rawSrc = getAttr(`<img ${updated}>`, "src");
    if (rawSrc && rawSrc.startsWith("/") && !rawSrc.startsWith("//")) {
      const abs = toAbsoluteImageUrl(rawSrc, baseOrigin);
      if (abs) {
        updated = updated.replace(
          /\bsrc\s*=\s*(?:"[^"]*"|'[^']*'|[^\s"'=<>`]+)/i,
          `src="${escapeAttr(abs)}"`,
        );
      }
    }

    const existingAlt = getAttr(`<img ${updated}>`, "alt");
    if (existingAlt === null || existingAlt.trim() === "") {
      if (/\balt\s*=/i.test(updated)) {
        updated = updated.replace(
          /\balt\s*=\s*(?:"[^"]*"|'[^']*'|[^\s"'=<>`]+)/i,
          `alt="${safeAlt}"`,
        );
      } else {
        updated += ` alt="${safeAlt}"`;
      }
    }

    if (!/\bloading\s*=/i.test(updated)) {
      updated += ` loading="lazy"`;
    }

    if (!/\bdecoding\s*=/i.test(updated)) {
      updated += ` decoding="async"`;
    }

    if (/\bstyle\s*=/i.test(updated)) {
      updated = updated.replace(
        /\bstyle\s*=\s*"([^"]*)"/i,
        (_m, styleVal: string) => {
          const next = /max-width\s*:/i.test(styleVal)
            ? styleVal
            : `${styleVal.replace(/;?\s*$/, ";")} max-width:100%; height:auto;`;
          return `style="${next.trim()}"`;
        },
      );
    } else {
      updated += ` style="max-width:100%;height:auto;"`;
    }

    return `<img${updated}${selfClose}>`;
  });
}
