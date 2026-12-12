# Technical SEO Changelog — Totthobox (`totthobox-fontend`)

- **Date:** December 12, 2026
- **Branch:** `main`
- **Baseline Commit:** `a379e5e` (tagged locally as `backup/pre-seo-audit-2026-12-12`)
- **Scope:** Group A safe, verified technical & on-page SEO fixes

## 1. Structured Data & Machine-Readable Dates
1. **`app/(main)/bangladesh/introduction/[slug]/IntroductionShowClient.tsx`**
   - **Root Cause:** Rendered `breadcrumbSchema` `<script type="application/ld+json">` twice (lines 108 and 208).
   - **Fix:** Removed duplicate JSON-LD block at line 208.
   - **Verification:** Built HTML for `/bangladesh/introduction/festivals-and-heritage-of-traditional-bengal` now contains exactly 1 `BreadcrumbList`.
2. **`app/(main)/signs/[category]/[sign]/page.tsx`**
   - **Root Cause:** Emitted `openGraph.type: "article"` without `ArticleStructuredData` or `publishedTime`/`modifiedTime`.
   - **Fix:** Added `ArticleStructuredData` and `openGraph.publishedTime` / `modifiedTime`.
   - **Verification:** Built HTML for `/signs/emergency/emergency-stop` includes `Article` and `BreadcrumbList` JSON-LD.
3. **Article OpenGraph Dates (`publishedTime` / `modifiedTime`)**
   - **Files Modified:**
     - `app/(main)/bangladesh/history/[slug]/page.tsx`
     - `app/(main)/bangladesh/establishment/[slug]/page.tsx`
     - `app/(main)/bangladesh/tourism/[slug]/page.tsx`
     - `app/(main)/bangladesh/introduction/[slug]/page.tsx`
     - `app/(main)/bangla/holiday/[slug]/page.tsx`
     - `app/(main)/islam/basic/[slug]/page.tsx`
     - `app/(main)/islam/dowan/[slug]/page.tsx`
     - `app/(main)/community/[slug]/page.tsx`
   - **Fix:** Added `publishedTime` and `modifiedTime` to `openGraph` whenever backend `created_at` / `updated_at` / `published_at` are present.

## 2. Open Graph Completeness (`og:url` & `og:image`)
1. **`app/(main)/international/country/[slug]/page.tsx`**
   - **Root Cause:** `openGraph` omitted `url` and `siteName`, causing 250 country pages to miss `og:url`.
   - **Fix:** Added `url: "https://totthobox.com/international/country/${encodeURIComponent(country.slug)}"` and `siteName: "Totthobox"`.
   - **Verification:** Built HTML for `/international/country/bangladesh` has `hasOgUrl: true`.
2. **Fallback `og:image` (`https://totthobox.com/og-image.png`)**
   - **Root Cause:** Overriding `openGraph` in child pages with `images: []` or without `images` cleared the root layout fallback.
   - **Files Modified:** `cookie-policy/page.tsx`, `copyright-policy/page.tsx`, `community/_category-page.tsx`, `community/[slug]/page.tsx`, `contact/[slug]/page.tsx`, `international/all-country/page.tsx`, `signs/[category]/page.tsx`, `signs/[category]/[sign]/page.tsx`, `history/[slug]/page.tsx`, `tourism/[slug]/page.tsx`, `introduction/[slug]/page.tsx`, `public-figure/[slug]/page.tsx`, `establishment/[slug]/page.tsx`, `islam/basic/[slug]/page.tsx`, `islam/dowan/[slug]/page.tsx`, `bangla/holiday/[slug]/page.tsx`.

## 3. Title & Meta Description Optimization
- **Long Titles Shortened:**
  - `bangladesh/establishment/[slug]/page.tsx`: Shortened suffix from `| বাংলাদেশের স্থাপনা ও প্রতিষ্ঠান | Totthobox` to `| বাংলাদেশের স্থাপনা` (or omitted when item title > 45 chars).
  - `bangladesh/introduction/[slug]/page.tsx`: Shortened suffix when item title > 45 chars.
  - `islam/basic/[slug]/page.tsx`: Shortened suffix when item title > 40 chars (live sample dropped from 105 to 72 chars).
  - `islam/dowan/[slug]/page.tsx`: Shortened suffix from `- আরবি, উচ্চারণ, অর্থ ও আমল | দোয়া সংগ্রহ | তথ্যবক্স` to `- অর্থ ও আমল | দোয়া` (or omitted when > 40 chars).
- **Short Meta Descriptions Expanded (120–155 chars):**
  - `app/(home)/page.tsx` (107 -> 121 chars)
  - `app/(home)/copyright-policy/page.tsx` (91 -> 130 chars)
  - `app/(main)/bangla/holiday/page.tsx` (90 -> 126 chars)
  - `app/(main)/pdf-editor/page.tsx` (57 -> 131 chars)
  - `app/(main)/converter/data/page.tsx` (108 -> 129 chars)
- **Long Meta Descriptions Trimmed (<= 155 chars):**
  - `app/(home)/disclaimer/page.tsx` (182 -> 137 chars)
  - `app/(home)/privacy-policy/page.tsx` (162 -> 134 chars)
  - `app/(home)/cookie-policy/page.tsx` (162 -> 114 chars)
  - `app/(main)/tools/image-resizer/page.tsx` (179 -> 141 chars)
  - `app/(main)/tools/password-generator/page.tsx` (174 -> 139 chars)
  - `app/(main)/tools/qrcode-generator/page.tsx` (213 -> 136 chars)
  - `app/(main)/tools/word-and-character-counter/page.tsx` (182 -> 140 chars)
  - `app/(main)/tools/writing-practice/page.tsx` (177 -> 137 chars)

## 4. Sitemap & Orphan Page Repair
1. **`app/sitemap.ts`**
   - Added `/tools/ai-content-checker` to `publicRoutes`.
   - Added `fetchIndexableSigns()` for `/signs/[category]/[sign]` routes.
   - Aligned `hasIndexableDowaContent()` with `islam/dowan/[slug]/page.tsx` field list.
   - **Verification:** Built `sitemap.xml.body` increased from 476 to 491 URLs.
2. **SSR Listing Coverage (Orphan Page Reduction)**
   - Increased initial SSR `per_page` from `10–15` to `60` on `bangladesh/history/page.tsx`, `bangladesh/establishment/page.tsx`, `bangla/holiday/page.tsx`, `bangladesh/public-figure/page.tsx` and to `50` on `islam/basic/page.tsx`, `islam/dowan/page.tsx`.
   - **Verification:** Built `history.html` and `establishment.html` now each render 40 direct `<a href>` detail links in SSR HTML without requiring JavaScript "Load More".

## 5. Redirect Cleanup
- **`next.config.ts`**: Removed redundant `/software`, `/software/all`, `/software/all/:platform`, `/software/:slug` redirects that overlapped with `/software/:path*` in `config/legacy-redirects.ts`.

## 6. Second-Level QA & Pre-Deployment Fixes (Round 2)
1. **Payload Safety Optimization (`history/page.tsx`, `establishment/page.tsx`, `bangla/holiday/page.tsx`)**
   - **Finding:** Fetching `per_page=60` and passing all 60 full-HTML items into `initialData` serialized 781 KB–1,065 KB into client RSC payloads.
   - **Fix:** Kept the cached (`revalidate: 1800`) server fetch at `per_page=60`, sliced `initialData.data` to `10` (`15` for holidays) for the client component, and rendered a lightweight server-only `<nav aria-label="...">` index of `<Link>`s (`slug` + `title` only) for the remaining items.
   - **Verification:** `bangla/holiday.html` renders 36 archive links + 15 client items = all 51 items; `history.html` and `establishment.html` render 40 links each.
2. **`/live-tv` Indexability Conflict (`app/(main)/live-tv/page.tsx`)**
   - **Fix:** Aligned `robots` to `{ index: false, follow: true }` matching `app/robots.ts` (`disallow: ["/live-tv"]`), trimmed `description` to <= 155 chars, and added `openGraph` with fallback `og-image.png`.
3. **Oversized Image (`public/totthobox_television.png`)**
   - **Fix:** Optimized in-place from `1,965,501` bytes (1.96 MB) to `66,402` bytes (64.8 KB, 512x512 quantized PNG), preserving the exact path precached by `public/sw.js`.
4. **Remaining Metadata Fixes**
   - `app/(home)/editorial-policy/page.tsx`: Changed `openGraph.type` from `"article"` to `"website"`.
   - `app/(main)/converter/length/page.tsx`, `app/(main)/international/crypto-forex/page.tsx`, `app/(main)/international/world-clock/page.tsx`: Shortened titles to <= 60 chars.
