# Remaining Issues & Manual Actions — Totthobox

## 1. Group B — Requires Content / Editorial Review (Not Auto-Modified)
1. **Related Articles / Contextual Internal Linking Widgets:**
   - **Issue:** Ahrefs reported 90 pages with only 1 dofollow incoming internal link.
   - **Action:** Add a compact "সম্পর্কিত তথ্য" (Related Items) link block on detail pages (`history`, `establishment`, `tourism`, `introduction`, `islam/basic`, `islam/dowan`, `bangla/holiday`) to strengthen topic clusters and reduce single-link pages.
2. **Backend CMS Content Enrichment & Date Freshness:**
   - **Issue:** 41 pages with missing/unchanged `updated_at` dates; 133 unique remote `image_url` / `first_media_url` checked across 9 API datasets returned 0 broken images, though inline HTML images inside CMS body fields or community posts should be periodically audited.
   - **Action:** Enrich thin (<300 words) CMS entries so they qualify for indexing and ensure CMS updates populate `updated_at`.

## 2. Group C — High-Risk / Production Operations (Requires Explicit Authorization)
1. **Production Deployment:**
   - All verified Group A fixes are ready locally on `main` (`npm run build` passed 590/590 pages). Git commit/push, production deployment, and cache warming (`npm run warm`) require explicit authorization.
2. **Server / SSR Performance for `/community` (1.35s) and `/about-us` (1.21s cold):**
   - `/community` is dynamically rendered on demand (`ƒ`). Consider short-TTL edge caching or backend query optimization after verifying auth/personalization boundaries.

## 3. Unavailable External Tools / Data Sources
- **Ahrefs Live API / Keywords Explorer / Site Explorer:** Not connected; keyword search volume and KD are marked `Unavailable` in `KEYWORD_RESEARCH_AND_MAPPING.csv`.
- **Google Search Console & GA4 API:** Not connected in this environment; indexing coverage, CTR, impressions, and Core Web Vitals field data require manual inspection in GSC after deployment.
