export type DialNumber = {
  tel: string;
  display: string;
};

const EDGE_TRIM_RE = /^[\s\u200B-\u200D\u2060\uFEFF]+|[\s\u200B-\u200D\u2060\uFEFF]+$/g;
const DELIMITER_RE = /[,/;\r\n|]+/;

/**
 * Converts Bengali (০-৯) and Devanagari (०-९) numerals to ASCII digits (0-9).
 */
export function normalizeDigitsToAscii(input: string): string {
  return input
    .replace(/[\u09E6-\u09EF]/g, (ch) => String(ch.charCodeAt(0) - 0x09e6))
    .replace(/[\u0966-\u096F]/g, (ch) => String(ch.charCodeAt(0) - 0x0966));
}

/**
 * Normalizes a human-readable phone string into a safe `tel:` target:
 * - Converts Bangla/Devanagari digits to ASCII 0-9
 * - Keeps only ASCII digits and a single leading `+`
 * - Returns `""` if no dialable digits remain
 */
export function normalizePhoneForTel(raw: string): string {
  const ascii = normalizeDigitsToAscii(raw).replace(EDGE_TRIM_RE, "");
  const stripped = ascii.replace(/[^\d+]/g, "");
  if (!stripped) return "";

  const hasLeadingPlus = stripped.startsWith("+");
  const digitsOnly = stripped.replace(/\+/g, "");
  if (!/\d/.test(digitsOnly)) return "";

  return hasLeadingPlus ? `+${digitsOnly}` : digitsOnly;
}

/**
 * Splits a backend phone field into individually dialable numbers.
 * Keeps the readable value intact for display and normalizes only `tel:`.
 */
export function toDialNumbers(raw?: string | null): DialNumber[] {
  if (!raw) return [];

  const seenTel = new Set<string>();
  const results: DialNumber[] = [];

  for (const part of raw.split(DELIMITER_RE)) {
    const display = part.replace(EDGE_TRIM_RE, "");
    if (!display) continue;

    const tel = normalizePhoneForTel(display);
    if (!/\d/.test(tel) || seenTel.has(tel)) continue;

    seenTel.add(tel);
    results.push({ display, tel });
  }

  return results;
}

/**
 * Merges and deduplicates dialable numbers across multiple backend phone fields.
 */
export function mergeDialNumbers(
  ...fields: Array<string | null | undefined>
): DialNumber[] {
  const seenTel = new Set<string>();
  const merged: DialNumber[] = [];

  for (const field of fields) {
    for (const item of toDialNumbers(field)) {
      if (seenTel.has(item.tel)) continue;
      seenTel.add(item.tel);
      merged.push(item);
    }
  }

  return merged;
}
