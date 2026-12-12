# Google AdSense Readiness Report — Totthobox (`totthobox.com`)

**Audit Date:** December 12, 2026  
**Note:** Passing technical and policy checks does not guarantee Google AdSense approval. No AdSense account settings, publisher IDs, or applications were modified during this audit.

## 1. Confirmed Compliance
- **`ads.txt` Present & Valid:** `public/ads.txt` is generated cleanly via `scripts/generate-ads-txt.mjs` and contains `google.com, pub-9522604367420521, DIRECT, f08c47fec0942fa0`.
- **Safe AdSense Script Gating:** `app/layout.tsx` gates the AdSense script (`ca-pub-...`) behind `ADSENSE_ENABLED === "true"` and `ADSENSE_CMP_READY === "true"`, preventing premature or unconsented ad loading.
- **Google Consent Mode v2:** Implemented in `<head>` of `app/layout.tsx` before GTM loads, with EEA/UK/CH region-specific defaults (`denied`) and `ads_data_redaction` enabled.
- **Thin-Content & Utility Ad Guard (`components/AdSlot.tsx`):** Server-side guard restricts ad slots exclusively to `pageType` `"article"` or `"guide"` with `contentWords >= 500`, excluding search, filter, tag, private, error, and thin utility pages.
- **Thin-Content `noindex` Guard (`lib/seo/word-count.ts`):** Dynamic article pages under 300 words automatically emit `noindex, follow`.
- **Required Trust & Policy Pages Present:**
  - `/about-us` (`app/(home)/about-us/page.tsx`)
  - `/contact-us` (`app/(home)/contact-us/page.tsx`)
  - `/privacy-policy` (`app/(home)/privacy-policy/page.tsx`)
  - `/terms-of-service` (`app/(home)/terms-of-service/page.tsx`)
  - `/disclaimer` (`app/(home)/disclaimer/page.tsx`)
  - `/editorial-policy`, `/corrections-policy`, `/cookie-policy`, `/copyright-policy`, `/authors`
- **Crawler Access:** `app/robots.ts` explicitly grants `Mediapartners-Google` full access (`allow: "/"`) to all public content routes.

## 2. Potential Policy Risks & Content Quality Concerns
1. **`/live-tv` Indexability & Ad Safety (Resolved):** `app/(main)/live-tv/page.tsx` has been aligned to `robots: { index: false, follow: true }`, matching `app/robots.ts` (`disallow: "/live-tv"`), and remains excluded from `sitemap.ts` and `AdSlot.tsx`.
2. **Community UGC Moderation:** `/community/[slug]` hosts user-generated questions and articles. While `isCommunityPostIndexable()` filters thin/unpublished posts, unmoderated UGC can introduce policy risks if spam or copyrighted text is published.
3. **Short/Unpopulated Backend Entries:** Some backend CMS records (`establishment`, `history`, `public-figure`, `islam/dowan`) may have sparse descriptions; the `<300` word `noindex` guard protects them from indexing, but expanding them in CMS improves overall site depth.

## 3. Technical Issues Found & Addressed
- **Orphan Pages:** Fixed SSR pagination on listing pages (`history`, `establishment`, `holiday`, `public-figure`, `islam/basic`, `islam/dowan`) with lightweight server-side `<nav>` link indexes so crawlers (including `Mediapartners-Google`) can discover all articles via HTML links without bloating client RSC payloads.
- **Open Graph & Schema:** Fixed missing `og:image`, `og:url`, `publishedTime`/`modifiedTime`, and duplicate `BreadcrumbList` JSON-LD.
- **Oversized Asset (Resolved):** `public/totthobox_television.png` was compressed in-place from 1.96 MB to 64.8 KB (`66,402` bytes) while preserving `public/sw.js` precaching.

## 4. Recommended Corrective Actions Before/During AdSense Review
1. Deploy the current verified build to production so `Mediapartners-Google` and `Googlebot` see the updated internal links, metadata, and schemas.
2. Verify in AdSense Console that `ADSENSE_CMP_READY=true` and your Google-certified CMP is active before enabling `ADSENSE_ENABLED=true` in production `.env`.
3. Audit backend CMS records for any broken `image_url` values (1 broken image reported by Ahrefs).
4. Keep `/live-tv` excluded from ad slots (already enforced by `AdSlot.tsx`).
