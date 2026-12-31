import type { SearchItem } from "@/types/search";

const SEARCH_ROUTES: Record<string, (item: SearchItem) => string> = {
  // Bangladesh Content
  tourism: (item) => `/bangladesh/tourism/${item._search_slug}`,
  introduction: (item) => `/bangladesh/introduction/${item._search_slug}`,
  establishment: (item) => `/bangladesh/establishment/${item._search_slug}`,
  person: (item) => `/bangladesh/public-figure/${item._search_slug}`,
  history: (item) => `/bangladesh/history/${item._search_slug}`,

  // International Content
  country: (item) =>
    item._search_slug
      ? `/international/country/${item._search_slug}`
      : "/international/all-country",
  dialing_code: () => "/international/calling-codes",
  "dialing-code": () => "/international/calling-codes",
  world_clock: () => "/international/world-clock",
  "world-clock": () => "/international/world-clock",
  forex: () => "/international/crypto-forex",

  // Contact & Emergency
  contact: (item) => `/contact/${item._search_slug}`,
  emergency: (item) => `/contact/${item._search_slug}`,

  // Islam
  islam: (item) => `/islam/basic/${item._search_slug}`,
  dowa: (item) => `/islam/dowan/${item._search_slug}`,

  // Bangla Calendar & Holidays
  holiday: (item) => `/bangla/holiday/${item._search_slug}`,
  calendar: () => `/bangla/calendar`,

  // Signs & Language
  sign: (item) => {
    const category = item._search_extra?.category;
    if (category) return `/signs/${category}`;
    return "/signs/all";
  },

  // Community
  community: (item) =>
    item._search_slug ? `/community/${item._search_slug}` : "/community",
  article: (item) =>
    item._search_slug ? `/community/${item._search_slug}` : "/community/article",
  question: (item) =>
    item._search_slug ? `/community/${item._search_slug}` : "/community/question",

  // Tools & Converters
  tool: (item) => item._search_url || `/tools/${item._search_slug}`,
  converter: (item) => item._search_url || `/converter/${item._search_slug}`,
  service: (item) => item._search_url || "/",
};

export function getSearchUrl(item: SearchItem): string {
  const type = item._search_type || "";
  const builder = SEARCH_ROUTES[type];
  if (builder) return builder(item);

  if (item._search_url && item._search_url !== "#") {
    // Strip internal origin so Next.js router.push() performs client-side navigation
    try {
      if (/^https?:\/\/(?:www\.)?totthobox\.com(?:\/|$)/i.test(item._search_url)) {
        const parsed = new URL(item._search_url);
        return `${parsed.pathname}${parsed.search}${parsed.hash}`;
      }
    } catch {
      // ignore
    }
    return item._search_url;
  }
  return "/";
}
