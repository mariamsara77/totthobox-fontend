const SITE_URL = "https://totthobox.com";
const BRAND_SUFFIX = " | তথ্যবক্স";

/**
 * Build a clean canonical URL (no trailing slash except root) with hreflang alternates.
 */
export function buildAlternates(pathname: string): {
  canonical: string;
  languages: Record<string, string>;
} {
  const normalized =
    !pathname || pathname === "/"
      ? ""
      : `/${pathname.replace(/^\/+|\/+$/g, "")}`;
  const url = `${SITE_URL}${normalized}`;
  return {
    canonical: url,
    languages: {
      "bn-BD": url,
      bn: url,
      "x-default": url,
    },
  };
}

export function stripHtmlToText(value: string = ""): string {
  return value
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/\s+/g, " ")
    .trim();
}

export function truncateAtWordBoundary(text: string, maxLen: number): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= maxLen) return clean;
  const slice = clean.slice(0, maxLen);
  const lastSpace = slice.lastIndexOf(" ");
  if (lastSpace > Math.floor(maxLen * 0.45)) {
    return slice.slice(0, lastSpace).trimEnd();
  }
  return slice.trimEnd();
}

/**
 * Normalizes a page title for use with `template: "%s | তথ্যবক্স"`:
 * removes duplicate brand suffixes and trims at word boundary so the final
 * rendered title fits within `maxTotalLen` (60 chars by default).
 */
export function formatPageTitle(rawTitle: string, maxTotalLen = 60): string {
  const stripped = rawTitle
    .replace(/\s*\|\s*(?:তথ্যবক্স|Totthobox|ছুটির ক্যালেন্ডার)\s*$/gi, "")
    .replace(/\s*\|\s*(?:তথ্যবক্স|Totthobox)\s*/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
  const maxInner = Math.max(20, maxTotalLen - BRAND_SUFFIX.length);
  return truncateAtWordBoundary(stripped, maxInner)
    .replace(/\s*[|\-–—:]\s*$/g, "")
    .trim();
}

/**
 * Build a meta description from complete sentence(s) of content,
 * targeting 114-155 chars and never cutting mid-word.
 */
export function buildMetaDescription(
  rawContent: string | null | undefined,
  fallbackText: string,
  minLen = 114,
  maxLen = 155,
): string {
  const clean = stripHtmlToText(rawContent || "");
  if (!clean) {
    return truncateAtWordBoundary(fallbackText, maxLen);
  }

  const sentences = clean.match(/[^।.!?]+[।.!?]+/g) || [clean];
  let result = "";

  for (const s of sentences) {
    const trimmed = s.trim();
    if (!trimmed) continue;
    const candidate = result ? `${result} ${trimmed}` : trimmed;
    if (candidate.length <= maxLen) {
      result = candidate;
      if (result.length >= minLen) break;
    } else {
      break;
    }
  }

  if (!result) {
    result = truncateAtWordBoundary(clean, maxLen);
  }

  if (result.length < minLen && fallbackText) {
    const combined = `${result} ${fallbackText}`.trim();
    if (combined.length <= maxLen) {
      result = combined;
    }
  }

  return truncateAtWordBoundary(result, maxLen);
}

export function buildOgImageUrl(title: string, section?: string): string {
  const params = new URLSearchParams({
    title: truncateAtWordBoundary(title, 80),
  });
  if (section) params.set("section", section);
  return `https://totthobox.com/api/og?${params.toString()}`;
}
