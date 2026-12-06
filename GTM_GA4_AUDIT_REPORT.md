# GTM, GA4 & Website Tracking Audit Report — Totthobox

**Date:** 2026-12-06  
**Project:** `totthobox-fontend` (Next.js 16.3.3 App Router, React 19.2.8)  
**Target Site:** https://totthobox.com  
**GTM Container ID:** `GTM-5RFHKJJJ`  
**GA4 Measurement ID:** `G-HGE2T2J8ZT`  

---

## 1. Executive Summary

An independent code-level and runtime audit of the Totthobox frontend tracking implementation identified **one critical GTM initialization defect** and **three secondary Consent Mode v2 / SPA tracking defects** that explain the Google Tag Manager diagnostic warnings ("Your tag has never been detected", "Tag stopped sending data", "Some landing pages are not tagged", "Tag not placed correctly") and duplicate/incomplete Data Layer events.

---

## 2. Original Problems & Confirmed Root Causes

### 2.1 Critical Root Cause: Missing GTM Bootstrap Snippet (`gtm.start` & `event: 'gtm.js'`)
- **Location:** `app/layout.tsx` (lines 244–248 prior to fix)
- **Observed Code:**
  ```tsx
  <Script
    id="google-tag-manager"
    strategy="afterInteractive"
    src={`https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`}
  />
  ```
- **Why It Failed:**
  1. Loading `gtm.js` directly via `<Script src="..." />` omitted Google Tag Manager's required bootstrap snippet that pushes `{'gtm.start': new Date().getTime(), event: 'gtm.js'}` into `window.dataLayer`.
  2. Without `gtm.start` and `event: 'gtm.js'` in `dataLayer`, GTM's `Container Loaded` (`gtm.js`) and `Initialization - All Pages` (`gtm.init`) lifecycle triggers did not fire properly.
  3. Google Tag Assistant and GTM Tag Coverage diagnostics flag containers missing the standard bootstrap sequence as **"Tag not placed correctly"**, **"Your tag has never been detected"**, **"Tag stopped sending data"**, and **"Some landing pages are not tagged"**.

### 2.2 Duplicate Consent Mode v2 `update` Calls
- **Locations:** `components/partials/TagManager.tsx` and `components/CookieSettings.tsx`
- **Root Causes:**
  1. `app/layout.tsx` (`#gtm-consent-default` in `<head>`) already reads `localStorage.getItem('cookie_consent')` synchronously and calls `gtag('consent', 'update', ...)` before GTM loads. However, `TagManager.tsx` also called `applyConsent(saved)` on mount in `useEffect`, pushing a **second** `['consent', 'update', ...]` and `consent_update` event for every returning visitor on every page load.
  2. When a visitor saved preferences in `CookieSettings.tsx`, `CookieSettings.tsx` called `pushConsentUpdate(...)` directly **and** dispatched `totthobox:consent-updated`, which triggered `TagManager.tsx` to call `applyConsent(...)` a second time.

### 2.3 Duplicate `page_view` on Consent Update & Empty `page_title` on SPA Navigations
- **Location:** `components/analytics/RouteTracker.tsx`
- **Root Causes:**
  1. `RouteTracker.tsx` listened to `totthobox:consent-updated` and emitted `page_view` whenever `detail.analytics === true`, even if the current page had **already** been tracked (e.g., a Bangladesh visitor with default `granted` consent opening Cookie Settings and clicking "সব গ্রহণ").
  2. `RouteTracker.tsx` used `window.setTimeout(..., 0)` on SPA navigation, which frequently executed before Next.js App Router committed the new route's `<title>` to `document.title` (observed as `"page_title": ""` in `TRACKING_VERIFICATION.md`).

### 2.4 Environment Variable Validation
- **Location:** `app/layout.tsx`
- `NEXT_PUBLIC_GTM_ID` was used without format validation against `/^GTM-[A-Z0-9]+$/i`.

### 2.5 External / Documentation Findings
1. **"Google-only container ID blocking tags and variables":** No `GT-` or `G-` script is loaded anywhere in the frontend codebase; only `GTM-5RFHKJJJ` is loaded. This diagnostic occurs in the Google Tag / GTM UI when viewing or linking a Google-only tag container (`GT-...` / `G-...`) instead of the standard GTM container (`GTM-5RFHKJJJ`), or when `GTM-5RFHKJJJ` has not been published with the Google Tag (`G-HGE2T2J8ZT`) inside it.
2. **`download_click` Event:** `TRACKING_VERIFICATION.md` previously referenced `<DownloadButton />` (`download_click`), which belonged to the removed `/software` routes (now permanently redirected to `/services` in `next.config.ts`). No `DownloadButton` or `trackDownload` exists in the current codebase.
3. **Dual `RouteTracker` Components in `app/layout.tsx`:** Confirmed intentional separation of concerns — `components/analytics/RouteTracker.tsx` pushes GA4 `page_view` events to `window.dataLayer` for GTM, while `components/tracking/RouteTracker.tsx` sends first-party telemetry to `/api/tracking/*`. They do not duplicate GTM `dataLayer` events.

---

## 3. Consent Mode v2 & Route Coverage Audit

- **EEA / UK / Switzerland (32 country codes):** Denied by default in `#gtm-consent-default` (`ad_storage`, `analytics_storage`, `ad_user_data`, `ad_personalization` = `'denied'`; `functionality_storage`, `security_storage` = `'granted'`). `lib/analytics.ts` also checks `tb_country` cookie / `sessionStorage` and blocks `dataLayer` custom events and `RouteTracker` when `tb_country` is in `EEA_UK_CH_COUNTRIES` without explicit opt-in.
- **Global / Bangladesh Visitors:** Granted by default in `#gtm-consent-default` and `hasAnalyticsConsent()`.
- **All App Router Pages:** Every route (`(home)`, `(main)`, `(auth)`, `(ai)`, `(chat)`, `not-found.tsx`) inherits `app/layout.tsx`. Sensitive OAuth callback routes (`/auth/callback`, `/auth/github/callback`) and internal/settings routes (`/api`, `/offline`, `/settings`, `/admin`, `/preview`) are excluded via `isIgnoredRoute()`. Public auth pages (`/login`, `/register`, `/forgot-password`, `/reset-password`) are tracked.
