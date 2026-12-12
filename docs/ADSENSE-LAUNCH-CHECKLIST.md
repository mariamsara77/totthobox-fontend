# AdSense & CMP Launch Checklist

Before enabling Google AdSense in production, complete **every** step below.

## 1. Publish a Google-Certified CMP
1. Sign in to **Google AdSense → Privacy & messaging**.
2. Create and publish a **GDPR / European regulations** (IAB TCF v2.2) consent message for `totthobox.com` (Google's built-in Funding Choices CMP).
3. Verify in browser DevTools that `typeof window.__tcfapi === "function"` is available and returns `tcloaded` / `useractioncomplete` events.

> **Why:** `lib/consent/index.ts` checks `window.__tcfapi`. If no certified CMP is active, `subscribeToAdConsent()` returns `false` and **no** `adsbygoogle.js` script or ad placeholder will load.

## 2. Verify Policy Pages & Verification Tag
- Confirm `https://totthobox.com/ads.txt` returns `google.com, pub-9522604367420521, DIRECT, f08c47fec0942fa0`.
- Confirm `<meta name="google-adsense-account" content="ca-pub-9522604367420521" />` is present in the root `<head>`.
- Confirm `/privacy-policy` and `/cookie-policy` reflect the active CMP and consent flow.

## 3. Enable Environment Variables
Production builds and deployments must **never** rely on a local `.env.local` file (which is gitignored and may enable ads locally). Set the host environment variables explicitly on your deployment platform (e.g. Vercel Project Settings → Environment Variables, server env, or CI/CD):

**Default (before CMP is live):**
```env
ADSENSE_ENABLED=false
ADSENSE_CMP_READY=false
NEXT_PUBLIC_ADSENSE_CLIENT=ca-pub-9522604367420521
```

**Only after the Google-certified CMP is live and verified:**
```env
ADSENSE_ENABLED=true
ADSENSE_CMP_READY=true
NEXT_PUBLIC_ADSENSE_CLIENT=ca-pub-9522604367420521
```
Keep `ADSENSE_ENABLED=false` and `ADSENSE_CMP_READY=false` in `.env.example` and default production environments. If deploying via Docker/VPS, confirm `.env.local` is excluded by `.dockerignore` and not copied into the production runtime directory.

## 4. Post-Launch Verification
1. Visit an eligible article/guide page **without** granting consent → verify **zero** requests to `pagead2.googlesyndication.com` and **zero** ad placeholders rendered.
2. Grant consent via the CMP banner → verify `adsbygoogle.js` loads and `<AdSlot />` renders only on eligible `article` / `guide` pages (`>= 500` content words).
