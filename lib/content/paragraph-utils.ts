/**
 * Presentation-layer helpers for splitting overly long plain-text or simple-HTML
 * paragraphs at safe sentence boundaries without altering any words, numbers, or punctuation.
 */

export function splitLongParagraph(text: string, maxChars = 260): string[] {
  const trimmed = text.trim();
  if (!trimmed || trimmed.length <= maxChars) {
    return trimmed ? [trimmed] : [];
  }

  // Split only at sentence-ending punctuation (Bangla dari `।`, `.`, `?`, `!`) followed by whitespace.
  const sentences = trimmed
    .split(/(?<=[।?!.])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  if (sentences.length <= 1) {
    return [trimmed];
  }

  const chunks: string[] = [];
  let current = "";

  for (const sentence of sentences) {
    if (!current) {
      current = sentence;
    } else if (current.length + 1 + sentence.length <= maxChars) {
      current = `${current} ${sentence}`;
    } else {
      chunks.push(current);
      current = sentence;
    }
  }

  if (current) {
    chunks.push(current);
  }

  return chunks.length > 0 ? chunks : [trimmed];
}

/**
 * Safely normalizes API-provided HTML for article body presentation:
 * 1. Demotes any embedded <h1> tags to <h2> so the page keeps a single primary H1.
 * 2. Splits long plain-text <p>...</p> blocks (> 300 chars, no nested HTML tags) at sentence boundaries.
 */
export function normalizeArticleHtml(html: string): string {
  if (!html || typeof html !== "string") return "";

  const demoted = html
    .replace(/<h1(\s|>)/gi, "<h2$1")
    .replace(/<\/h1>/gi, "</h2>");

  return demoted.replace(
    /<p([^>]*)>([\s\S]*?)<\/p>/gi,
    (fullMatch, attrs: string, inner: string) => {
      // Skip paragraphs that contain nested HTML tags (links, lists, formatting, etc.)
      if (/<[a-z][\s\S]*>/i.test(inner)) {
        return fullMatch;
      }
      const chunks = splitLongParagraph(inner, 280);
      if (chunks.length <= 1) {
        return fullMatch;
      }
      return chunks.map((chunk) => `<p${attrs}>${chunk}</p>`).join("");
    },
  );
}
