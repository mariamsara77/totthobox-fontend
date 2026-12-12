/**
 * Curated list of country slugs that remain indexable and included in sitemap.xml.
 * All other country pages remain accessible and linked from /international/all-country,
 * but receive `robots: { index: false, follow: true }`.
 *
 * Note: Türkiye maps to `t-rkiye` in `lib/countries.ts` slug generation.
 * Owner: review and edit this list to control which country pages are indexed.
 */
export const INDEXABLE_COUNTRY_SLUGS: readonly string[] = [
  "bangladesh",
  "india",
  "pakistan",
  "nepal",
  "bhutan",
  "sri-lanka",
  "maldives",
  "myanmar",
  "china",
  "japan",
  "south-korea",
  "singapore",
  "malaysia",
  "thailand",
  "saudi-arabia",
  "united-arab-emirates",
  "qatar",
  "kuwait",
  "oman",
  "bahrain",
  "united-kingdom",
  "united-states",
  "canada",
  "australia",
  "germany",
  "italy",
  "france",
  "russia",
  "t-rkiye",
  "iran",
  "indonesia",
];

const INDEXABLE_COUNTRY_SET = new Set<string>(INDEXABLE_COUNTRY_SLUGS);

export function isIndexableCountrySlug(slug: string): boolean {
  return INDEXABLE_COUNTRY_SET.has(slug);
}
