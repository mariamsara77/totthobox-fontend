import type { Redirect } from "next/dist/lib/load-custom-routes";

/**
 * Isolated legacy URL redirect configuration for Google Search Console 404 cleanup.
 *
 * Set `LEGACY_REDIRECTS_ENABLED = false` in `.env` (or change the fallback below)
 * to disable all legacy redirects cleanly without touching any app routes.
 */
export const LEGACY_REDIRECTS_ENABLED =
  process.env.LEGACY_REDIRECTS_ENABLED !== "false";

/**
 * Permanent (308) redirects ONLY for legacy URLs that have an equivalent
 * active destination in the current app. Truly removed sections and bot/probe
 * URLs (e.g. /wp-admin, /_debugbar, /cdn-cgi) are intentionally left as 404
 * to avoid Soft-404 penalties in Google Search Console and AdSense.
 */
const LEGACY_REDIRECT_RULES: Redirect[] = [
  // 1. International & Country routes
  {
    source: "/international",
    destination: "/international/all-country",
    permanent: true,
  },
  // Fix legacy diacritic-stripped country slugs before generic rules
  {
    source: "/international/all-country/t-rkiye",
    destination: "/international/country/turkiye",
    permanent: true,
  },
  {
    source: "/international/t-rkiye",
    destination: "/international/country/turkiye",
    permanent: true,
  },
  {
    source: "/international/all-country/cura-ao",
    destination: "/international/country/curacao",
    permanent: true,
  },
  {
    source: "/international/cura-ao",
    destination: "/international/country/curacao",
    permanent: true,
  },
  {
    source: "/international/all-country/s-o-tom-and-pr-ncipe",
    destination: "/international/country/sao-tome-and-principe",
    permanent: true,
  },
  {
    source: "/international/s-o-tom-and-pr-ncipe",
    destination: "/international/country/sao-tome-and-principe",
    permanent: true,
  },
  {
    source: "/international/all-country/land-islands",
    destination: "/international/country/aland-islands",
    permanent: true,
  },
  {
    source: "/international/land-islands",
    destination: "/international/country/aland-islands",
    permanent: true,
  },
  {
    source: "/international/all-country/r-union",
    destination: "/international/country/reunion",
    permanent: true,
  },
  {
    source: "/international/r-union",
    destination: "/international/country/reunion",
    permanent: true,
  },
  {
    source: "/international/all-country/saint-barth-lemy",
    destination: "/international/country/saint-barthelemy",
    permanent: true,
  },
  {
    source: "/international/saint-barth-lemy",
    destination: "/international/country/saint-barthelemy",
    permanent: true,
  },
  // /international/all-country/<slug> -> /international/country/<slug>
  {
    source: "/international/all-country/:slug",
    destination: "/international/country/:slug",
    permanent: true,
  },
  // /international/<country-slug> -> /international/country/<country-slug>
  {
    source:
      "/international/:slug((?!all-country$|country$|calling-codes$|crypto-forex$|world-clock$)[^/]+)",
    destination: "/international/country/:slug",
    permanent: true,
  },

  // 2. File & Image Converter routes
  {
    source: "/file-converter",
    destination: "/converter/document",
    permanent: true,
  },
  {
    source: "/file-converter/:path*",
    destination: "/converter/:path*",
    permanent: true,
  },
  {
    source: "/image-converter",
    destination: "/converter/image",
    permanent: true,
  },

  // 3. Tools routes
  {
    source: "/tools/word-counter",
    destination: "/tools/word-and-character-counter",
    permanent: true,
  },

  // 4. Calendar & Holiday routes
  {
    source: "/calendar",
    destination: "/bangla/calendar",
    permanent: true,
  },
  {
    source: "/calendar/holiday",
    destination: "/bangla/holiday",
    permanent: true,
  },
  {
    source: "/calendar/holiday/:slug*",
    destination: "/bangla/holiday/:slug*",
    permanent: true,
  },

  // 5. Islam routes
  {
    source: "/islam/basicislam",
    destination: "/islam/basic",
    permanent: true,
  },
  {
    source: "/islam/basicislam/:slug*",
    destination: "/islam/basic/:slug*",
    permanent: true,
  },
  {
    source: "/islam/al-quran",
    destination: "/islam/basic",
    permanent: true,
  },

  // 6. Profile, Contact, Bangladesh & nested Software routes
  {
    source: "/profile",
    destination: "/settings/profile",
    permanent: true,
  },
  {
    source: "/profile/settings",
    destination: "/settings/profile",
    permanent: true,
  },
  {
    source: "/profile/password",
    destination: "/settings/password",
    permanent: true,
  },
  {
    source: "/profile/community",
    destination: "/settings/community",
    permanent: true,
  },
  {
    source: "/contact",
    destination: "/contact-us",
    permanent: true,
  },
  {
    source: "/help",
    destination: "/contact-us",
    permanent: true,
  },
  {
    source: "/abngladesh",
    destination: "/bangladesh",
    permanent: true,
  },
  {
    source: "/abngladesh/:path*",
    destination: "/bangladesh/:path*",
    permanent: true,
  },
  {
    source: "/bangladesh/intruduction",
    destination: "/bangladesh/introduction",
    permanent: true,
  },
  {
    source: "/bangladesh/intruduction/:slug*",
    destination: "/bangladesh/introduction/:slug*",
    permanent: true,
  },
  {
    source: "/software/:path*",
    destination: "/services",
    permanent: true,
  },

  // 7. Short-alias & legacy redirects
  {
    source: "/bd",
    destination: "/bangladesh",
    permanent: true,
  },
  {
    source: "/converter/rupantor",
    destination: "/services#converter",
    permanent: true,
  },
  {
    source: "/tools/age",
    destination: "/tools/age-calculator",
    permanent: true,
  },
  {
    source: "/home",
    destination: "/",
    permanent: true,
  },
];

export function getLegacyRedirects(): Redirect[] {
  if (!LEGACY_REDIRECTS_ENABLED) {
    return [];
  }
  return LEGACY_REDIRECT_RULES;
}
