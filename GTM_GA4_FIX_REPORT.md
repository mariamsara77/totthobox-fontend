# GTM & GA4 Fix Report — Totthobox

**Date:** 2026-12-06  
**Workspace:** `f:\totthobox-fontend`  

---

## 1. Files Modified

| File | Summary of Changes |
| :--- | :--- |
| `app/layout.tsx` | Replaced bare `<Script src="...gtm.js">` with Google's official GTM inline bootstrap snippet (`gtm.start` + `event: 'gtm.js'`); added `/^GTM-[A-Z0-9]+$/i` validation on `NEXT_PUBLIC_GTM_ID`; tightened boolean checks (`=== true`) in `#gtm-consent-default`. |
| `components/partials/TagManager.tsx` | Removed redundant mount-time `applyConsent(saved)` call because `#gtm-consent-default` in `<head>` already applies saved `cookie_consent` synchronously before GTM loads. `TagManager` now handles runtime `totthobox:consent-updated` events only. |
| `components/CookieSettings.tsx` | Removed duplicate `pushConsentUpdate()` helper and call; `CookieSettings` now updates `localStorage` and dispatches `totthobox:consent-updated` so `TagManager` performs the single `gtag('consent', 'update', ...)` call. |
| `components/analytics/RouteTracker.tsx` | Added `hasTrackedCurrentRouteRef` to prevent duplicate `page_view` events when consent is updated on an already-tracked page; switched SPA `page_view` push to `requestAnimationFrame` + `setTimeout(..., 50)` so `document.title` is committed before pushing to `dataLayer`; extracted `pushPageView` helper. |

---

## 2. Changes Implemented in Detail

### 2.1 Official GTM Bootstrap Sequence (`app/layout.tsx`)
- `#gtm-consent-default` runs synchronously in `<head>` first (`window.dataLayer`, `gtag`, regional EEA/UK/CH denied default, global granted default, `ads_data_redaction`, and saved `cookie_consent` override).
- `<Script id="google-tag-manager" strategy="afterInteractive">` now executes Google's official GTM bootstrap snippet:
  - Pushes `{'gtm.start': new Date().getTime(), event: 'gtm.js'}` to `window.dataLayer`.
  - Injects `<script async src="https://www.googletagmanager.com/gtm.js?id=GTM-5RFHKJJJ">`.
- `<noscript>` iframe remains immediately after `<body>` opening tag.
- Exactly **one** GTM container (`GTM-5RFHKJJJ`) is loaded across the entire application.

### 2.2 Single-Source Consent Mode v2 Updates (`TagManager.tsx` & `CookieSettings.tsx`)
- Eliminated double `gtag('consent', 'update', ...)` calls on returning-visitor page loads and on interactive Accept/Deny/Save actions.

### 2.3 Duplicate-Free SPA `page_view` Tracking (`RouteTracker.tsx`)
- Initial hard load is skipped by `RouteTracker` (handled by GTM `Initialization - All Pages` when consent is granted).
- Subsequent Next.js App Router navigations push `{ event: "page_view", page_path, page_title, page_location }` once per route change with accurate `document.title`.
- `totthobox:consent-updated` emits `page_view` **only** if `analytics === true` and the current route was not already tracked (e.g., an EEA visitor opting in on the current page).

---

## 3. Manual Google Dashboard Actions Required

Frontend code changes cannot publish GTM containers or modify GA4/GTM account settings. Complete these steps in your Google accounts:

1. **Verify Container Type in Google Tag Manager:**
   - Open [Google Tag Manager](https://tagmanager.google.com/) and ensure you are inside the standard Web GTM container **`GTM-5RFHKJJJ`** (NOT a Google-only `GT-...` tag container).
2. **Verify Google Tag & GA4 Event Tags inside `GTM-5RFHKJJJ`:**
   - **Variable:** `GA4 Measurement ID` = `G-HGE2T2J8ZT`
   - **Tag 1 (Google Tag):** Tag ID `{{GA4 Measurement ID}}`, Configuration Parameter `send_page_view` = `false`, Trigger = `Initialization - All Pages`, Consent = `analytics_storage`.
   - **Tag 2 (GA4 Event - Virtual Page View):** Event Name `page_view`, Parameters `page_location`, `page_path`, `page_title` mapped to `dlv - *`, Triggers = `Initialization - All Pages` + `Custom Event - page_view`, Consent = `analytics_storage`.
   - **Tags 3 & 4:** Custom events (`tool_used`, `converter_used`, `search`, `outbound_click`, `share`, `404_view`, `infinite_scroll_load`, `contact_click`) triggered by their respective Custom Event triggers.
3. **Publish the GTM Container:**
   - Click **Submit** -> **Publish** in `GTM-5RFHKJJJ` so the live container includes all tags and triggers.
4. **Verify Deployment Environment Variables:**
   - Confirm `NEXT_PUBLIC_GTM_ID=GTM-5RFHKJJJ` and `NEXT_PUBLIC_GA_ID=G-HGE2T2J8ZT` are set in production (Vercel) and redeploy.
