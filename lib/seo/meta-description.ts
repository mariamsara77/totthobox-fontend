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

/**
 * Truncate text at a word boundary without cutting mid-word.
 */
export function truncateAtWordBoundary(text: string, maxLen = 160): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= maxLen) return clean;

  const slice = clean.slice(0, maxLen);
  const lastSpace = slice.lastIndexOf(" ");
  if (lastSpace > Math.floor(maxLen * 0.5)) {
    return slice.slice(0, lastSpace).trimEnd();
  }
  return slice.trimEnd();
}

/**
 * Build a clean meta description from the first complete sentence(s) of content,
 * targeting 140-160 characters and never cutting mid-word.
 */
export function buildMetaDescription(
  rawContent: string | null | undefined,
  fallbackText: string,
  minLen = 140,
  maxLen = 160,
): string {
  const clean = stripHtmlToText(rawContent || "");
  if (!clean) {
    return truncateAtWordBoundary(fallbackText, maxLen);
  }

  // Split into sentences preserving Bengali dari (।) and standard punctuation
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
