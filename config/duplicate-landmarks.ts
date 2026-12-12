/**
 * Cross-section canonical mapping for duplicate landmarks appearing under both
 * /bangladesh/tourism/[slug] and /bangladesh/establishment/[slug].
 *
 * Key: weaker tourism slug (excluded from sitemap, canonical points to establishment).
 * Value: stronger canonical establishment path.
 */
export const TOURISM_CANONICAL_OVERRIDES: Record<string, string> = {
  "tara-moshjid": "/bangladesh/establishment/tara-masjid",
  "paharpur-buddha-bihar-gyanpith": "/bangladesh/establishment/paharpur-bouddh-bihar",
  "mujibnagar-memorial-witness-of-independence": "/bangladesh/establishment/mujibnagar-monument",
  "shat-gombuj-mosque-bagerhat": "/bangladesh/establishment/shat-gmbuj-msjid",
};

export function isNonCanonicalTourismSlug(slug: string): boolean {
  return Object.prototype.hasOwnProperty.call(TOURISM_CANONICAL_OVERRIDES, slug);
}
