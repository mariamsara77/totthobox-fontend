# GTM & GA4 Verification Report — Totthobox

**Date:** 2026-12-06  
**Environment:** Local Production Build (`next build --webpack` + `next start -p 3000`)  

---

## 1. Test Commands Executed & Actual Results

| Check | Command | Result |
| :--- | :--- | :--- |
| TypeScript Typecheck | `npx tsc --noEmit` | **Passed** (exit code 0, 0 errors) |
| ESLint | `npm run lint` | **Passed** (exit code 0, 0 errors, 525 pre-existing warnings in unrelated files) |
| Production Build | `npm run build` | **Passed** (exit code 0, nav registry & design token checks ran, 590/590 static pages generated, PWA compiled) |
| Existing DataLayer Script | `node scripts/verify-gtm-datalayer.mjs` | **Passed** (exit code 0, all 3 scenarios passed) |
| Full GTM/GA4 Playwright Suite | `node "...\scratch\verify-gtm-full.mjs"` | **Passed** (**25/25 checks passed**, exit code 0) |

---

## 2. Local Playwright Verification Details (`25/25 Passed`)

1. **GTM Bootstrap & Network:**
   - Single `<script>` tag for `https://www.googletagmanager.com/gtm.js?id=GTM-5RFHKJJJ` in DOM.
   - Network request to `https://www.googletagmanager.com/gtm.js?id=GTM-5RFHKJJJ` returned **HTTP 200**.
   - `{'gtm.start': <timestamp>, event: 'gtm.js'}` pushed **once** to `window.dataLayer`.
   - Consent defaults (`consent`, `default` for EEA/UK/CH and global) precede `gtm.js` (`gtmStartIdx=3`).
   - Zero browser console errors observed on the tested flow.
2. **Client-Side Navigation & Refresh (Bangladesh Visitor `tb_country=BD`):**
   - Initial hard load (`/`): `RouteTracker` `page_view` count = `0` (GTM handles initial).
   - SPA navigation to `/about-us`: `1` `page_view` pushed with non-empty `page_title` (`"আমাদের সম্পর্কে (About Us) | তথ্যবক্স | Totthobox"`).
   - SPA navigation to `/contact-us`: `+1` `page_view` (total `2`) with non-empty `page_title` (`"যোগাযোগ করুন (Contact Us) | তথ্যবক্স | Totthobox"`).
   - Clicking "সব গ্রহণ" in Cookie Settings while already granted: **0** duplicate `page_view` events (`pvCount=2`), **1** `consent update` call.
   - Browser refresh (`page.reload()`): `gtm.js` = `1`, `RouteTracker` `page_view` = `0`, returning-visitor `consent update` = `1`.
3. **Direct Landing Pages & Custom Events:**
   - `/converter/land`: GTM initialized once, `converter_used` emitted once.
   - `/tools/age-calculator`: GTM initialized once, `tool_used` emitted once.
   - `/search`, `/community`, `/login`: GTM initialized once on each route.
   - `/non-existent-page-gtm-test`: GTM initialized once, `404_view` emitted once.
4. **EEA Visitor (`tb_country=DE`) & Denied Opt-Out:**
   - EEA visitor without consent: `tool_used` = `0`, `page_view` = `0`, `tb_visitor_id` = `null`.
   - EEA visitor clicking "সব গ্রহণ": emits `1` `page_view` for the untracked page and `1` `consent update`.
   - Saved denied opt-out (`analytics: false, marketing: false`): applies `analytics_storage: "denied"` once on load, blocks `page_view` across navigations, and keeps `tb_visitor_id` = `null`.

---

## 3. Local vs. Production Verification Scope

- **Verified Locally:** GTM bootstrap (`gtm.start` / `gtm.js`), HTTP 200 fetch of `gtm.js?id=GTM-5RFHKJJJ`, Consent Mode v2 ordering and deduplication, SPA `page_view` deduplication and titles, custom `dataLayer` events (`converter_used`, `tool_used`, `404_view`), and multi-route coverage.
- **Cannot Be Verified Locally (Requires Live Google Account Access):** Publishing `GTM-5RFHKJJJ`, clearing Google's server-side diagnostic banners, and observing live hits in GA4 DebugView / Realtime on `https://totthobox.com`.

---

## 4. Production Verification Checklist

After deploying these code changes and publishing `GTM-5RFHKJJJ`:

- [ ] **GTM Preview / Tag Assistant:** Connect to `https://totthobox.com`; confirm `GTM-5RFHKJJJ` connects and `Container Loaded (gtm.js)` + `Initialization (gtm.init)` appear.
- [ ] **Consent Tab (Non-EEA / Bangladesh):** Confirm `analytics_storage` and `ad_storage` default to `Granted`.
- [ ] **Consent Tab (EEA/UK/CH via VPN):** Confirm `analytics_storage` and `ad_storage` default to `Denied`, and update to `Granted` when clicking Accept.
- [ ] **Google Tag Firing:** Confirm `Google Tag (G-HGE2T2J8ZT)` fires once on `Initialization - All Pages` with `send_page_view: false`.
- [ ] **GA4 DebugView & Realtime:** Confirm exactly **1** `page_view` on initial load, **1** `page_view` per SPA navigation, and **0** duplicates on consent save.
- [ ] **Custom Events in GA4 DebugView:** Test `tool_used`, `converter_used`, `search`, `outbound_click`, `share`, `404_view`, and `infinite_scroll_load`.
- [ ] **Multiple Landing Pages:** Test `/`, `/converter/land`, `/tools/age-calculator`, `/search`, `/community`, `/login`, and an article page directly.
- [ ] **Console & Network:** Confirm `gtm.js?id=GTM-5RFHKJJJ` and `g/collect` requests return HTTP 200/204 with zero console errors.
