# Totthobox (totthobox.com) — সম্পূর্ণ SEO, Google AdSense, পারফরম্যান্স, ক্যাশিং ও নিরাপত্তা অডিট রিপোর্ট

**অডিট তারিখ:** ৫ ডিসেম্বর ২০২৬  
**অডিটকৃত প্রজেক্ট:** `f:\totthobox-fontend` (Next.js `16.3.3`, React `19.2.8`)  
**লাইভ সাইট:** `https://totthobox.com` (Vercel-এ হোস্টেড; `www` সাবডোমেইনে Cloudflare প্রক্সি)  
**ব্যাকএন্ড API:** `https://admin.totthobox.com/api` (Laravel)  

> [!IMPORTANT]
> **লোকাল কোডবেস বনাম লাইভ ডিপ্লয়মেন্ট পার্থক্য:** `git status` অনুযায়ী লোকাল রিপোজিটরিতে বেশ কিছু আনকমিটেড পরিবর্তন রয়েছে (যেমন `/community`, `/corrections-policy`, নতুন `page.tsx` মেটাডাটা আপডেট)। লাইভ `https://totthobox.com` বর্তমানে ২৭–২৮ নভেম্বর ২০২৬-এর বিল্ড পরিবেশন করছে (যেমন লাইভে `/community` এখন `404 Not Found` দেয় এবং লাইভ `sitemap.xml`-এ ৪৬৭টি URL আছে)। এই রিপোর্টে কোডবেস এবং লাইভ সাইট উভয়ের প্রমাণ আলাদাভাবে উল্লেখ করা হয়েছে।

---

## ১. এক্সিকিউটিভ সামারি

### Google AdSense অনুমোদনের সামগ্রিক ঝুঁকি: **উচ্চ (High)**

সাইটটিতে ট্রাস্ট পেজ, পাতলা কনটেন্ট গার্ড (`word-count.ts`) এবং `AdSlot` গার্ডের মতো ভালো ভিত্তি থাকলেও **তিনটি বড় ব্লকার** এবং বেশ কিছু **SEO ও কনটেন্ট-মানের ঝুঁকি** থাকায় বর্তমান অবস্থায় AdSense অনুমোদনের ঝুঁকি **উচ্চ**:

1. **EEA/UK/CH কুকি কনসেন্ট (CMP) ব্যানার কার্যকর না হওয়া:** `CookieSettings.tsx` `tb_country` কুকির ওপর নির্ভর করে, কিন্তু `app/api/geo/route.ts` ফ্রন্টএন্ডের কোথাও কল করা হয়নি এবং `proxy.ts`-ও কুকি সেট করে না। ফলে `tb_country` কখনোই সেট হয় না এবং ইউরোপীয়/UK ভিজিটরদের জন্য কনসেন্ট ব্যানার আসে না। পাশাপাশি, Google-সার্টিফায়েড IAB TCF v2.2 CMP না থাকায় `ADSENSE_CMP_READY=true` করা ঝুঁকিপূর্ণ।
2. **অযোগ্য পেজেও গ্লোবাল AdSense স্ক্রিপ্ট লোড ও হোমপেজে গার্ড বাইপাস:** `app/layout.tsx` (লাইভ HTML-এ `google-adsense-account` মেটা ট্যাগ ও স্ক্রিপ্টের শর্তসাপেক্ষ লোডিং) গ্লোবাল লেআউটে থাকায় Auto Ads চালু হলে `/login`, `/ai/chat`, `/search`, `/404`-এর মতো পেজেও বিজ্ঞাপন দেখানোর ঝুঁকি থাকে। এছাড়া `app/(home)/page.tsx` (লাইন ১৭৬-১৮৩) ডিরেক্টরি/লিস্টিং পেজ হওয়া সত্ত্বেও `pageType="article"` এবং হার্ডকোডেড `contentWords={650}` পাস করে `AdSlot`-এর সুরক্ষা বাইপাস করেছে।
3. **লোকাল বনাম লাইভ অমিল ও UGC মডারেশন ঘাটতি:** লাইভ সাইটে `/community` `404 Not Found` (`X-Matched-Path: /404`), অথচ ফুটার ও লোকাল সাইটম্যাপে তা লিংক করা। পাশাপাশি `components/community/` এবং `components/comments/`-এ ব্যবহারকারীদের জন্য কোনো **Report / Flag** বাটন নেই।

### সবচেয়ে গুরুত্বপূর্ণ ১০টি সমস্যা

| ক্রম | গুরুত্ব | বিভাগ | সমস্যা | প্রমাণ |
| :--- | :--- | :--- | :--- | :--- |
| ১ | **Critical** | AdSense / Privacy | `/api/geo` কোথাও কল না করায় `tb_country` কুকি সেট হয় না; EEA/UK/CH ব্যানার কখনো দেখায় না; Google-certified IAB TCF CMP নেই | `components/CookieSettings.tsx:46-49,92-94`, `app/api/geo/route.ts:22-28` |
| ২ | **Critical** | SEO / Live Deploy | লাইভ সাইটে `/community` রিটার্ন করে `404 Not Found`, অথচ লোকাল `Footer.tsx` ও `sitemap.ts`-এ এটি যুক্ত | লাইভ `GET https://totthobox.com/community` → `HTTP/1.1 404 Not Found` (`X-Matched-Path: /404`) |
| ৩ | **High** | SEO | `robots.ts` `/live-tv` ব্লক করেছে, কিন্তু `sitemap.ts` ও `live-tv/page.tsx` এটিকে `index: true` হিসেবে যুক্ত করেছে | `app/robots.ts:14`, `app/sitemap.ts:80`, `app/(main)/live-tv/page.tsx:36-39` |
| ৪ | **High** | SEO | প্রায় সব পেজে ডাবল ব্র্যান্ডিং (`\| তথ্যবক্স \| Totthobox` বা `\| Totthobox \| Totthobox`), কারণ `layout.tsx`-এ `template: "%s \| Totthobox"` আছে | `app/layout.tsx:77`, লাইভ `/about-us` ও `/tools/age-calculator` `<title>` |
| ৫ | **High** | AdSense | `app/(home)/page.tsx` ডিরেক্টরি পেজ হয়েও `pageType="article"` ও `contentWords={650}` দিয়ে `AdSlot` গার্ড বাইপাস করেছে; `layout.tsx` গ্লোবাল স্ক্রিপ্ট লোড করে | `app/(home)/page.tsx:176-183`, `app/layout.tsx:249-256` |
| ৬ | **High** | AdSense / UGC | কমিউনিটি পোস্ট ও মন্তব্যে কোনো ব্যবহারকারী-মুখী Report / Flag বাটন নেই; ব্যাকএন্ডে মাত্র ১টি কমিউনিটি পোস্ট আছে | `components/community/*`, `components/comments/*`, লাইভ `/api/community/posts` (`total: 1`) |
| ৭ | **High** | SEO | `www.totthobox.com` থেকে `totthobox.com`-এ **307 Temporary Redirect** এবং `strict-transport-security: max-age=0` | লাইভ `curl -I https://www.totthobox.com/` → `HTTP/1.1 307` |
| ৮ | **Medium** | SEO / Semantics | হোমপেজে নেস্টেড `<main>` ট্যাগ (`HomeLayout`-এ `<main>` এবং `HomePage`-এ আরেকটি `<main>`) | `app/(home)/layout.tsx:27`, `app/(home)/page.tsx:137` |
| ৯ | **Medium** | SEO / Sitemap | লাইভ `sitemap.xml`-এর ৪৬৭টি URL-এর মধ্যে মাত্র ৮টিতে `<lastmod>` আছে; `land-islands` রিডাইরেক্ট স্লাগ এখনো সাইটম্যাপে; `/signs/[category]/[sign]` সাইটম্যাপে নেই | লাইভ `sitemap.xml`, `config/legacy-redirects.ts:57-60` |
| ১০ | **Medium** | Security / Caching | `next.config.ts`-এ কোনো `Content-Security-Policy` হেডার নেই; `/api/backend/[...path]` ব্যাকএন্ড ফেইল হলে HTTP `200` রিটার্ন করে | `next.config.ts:62-90`, `app/api/backend/[...path]/route.ts:41-45` |

---

## ২. প্রজেক্ট ম্যাপ (রাউট × রেন্ডারিং × ডেটা সোর্স)

### কনফিগারেশন ও কোর ফাইল
- **Root Layout:** `app/layout.tsx` (`lang="bn"`, ৪টি ফন্ট: `geistSans`, `geistMono`, `hindSiliguri`, `notoSansBengali`, Consent Mode v2 স্ক্রিপ্ট, GTM `GTM-5RFHKJJJ`, শর্তসাপেক্ষ AdSense স্ক্রিপ্ট, `SiteStructuredData`)।
- **Sub-Layouts:**
  - `app/(home)/layout.tsx` (`NavbarHeader` + `<main>` + `Footer`)
  - `app/(main)/layout.tsx` (`Sidebar` + `<main>` + `HelpfulContent` + `RelatedLinks` + `Footer`)
  - `app/(auth)/layout.tsx`, `app/(chat)/layout.tsx` (`noindex, nofollow`), `app/(ai)/layout.tsx` (`noindex, nofollow`), `app/(main)/settings/layout.tsx` (`noindex, nofollow`), `app/(home)/offline/layout.tsx` (`noindex, nofollow`)।
- **SEO & PWA ফাইল:** `app/robots.ts` (`force-static`, `revalidate=86400`), `app/sitemap.ts` (`revalidate=86400`), `app/manifest.ts`, `app/feed.xml/route.ts`, `public/ads.txt` (বিল্ডের সময় `scripts/generate-ads-txt.mjs` দ্বারা তৈরি হয়)।
- **প্রক্সি/মিডলওয়্যার:** `proxy.ts` (`/community?type=...` → 308 রিডাইরেক্ট, প্রোটেক্টেড পাথ `/dashboard`, `/profile`, `/settings`, `/messages` চেক ও `no-store` হেডার)।

### রাউট ম্যাপিং টেবিল

| রাউট গ্রুপ / পাথ | রেন্ডারিং মোড | `revalidate` / `dynamic` | ডেটা সোর্স (API / লোকাল) | `sitemap.ts` | `robots` |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `/` (`(home)/page.tsx`) | ISR | `1800` | `config/navigation.ts`, `CommunitySpotlight`, `EmergencyContacts` | হ্যাঁ | `index, follow` |
| `/about-us`, `/authors`, `/contact-us`, `/services`, `/privacy-policy`, `/terms-of-service`, `/disclaimer`, `/cookie-policy`, `/copyright-policy`, `/corrections-policy` | ISR / Static | `86400` | স্ট্যাটিক কনটেন্ট (`ContactClient` POST → `/api/contact`) | হ্যাঁ | `index, follow` |
| `/users/[slug]` | ISR | `1800` | `GET /api/users/{slug}/profile` | না | শর্তসাপেক্ষ (`<300` শব্দে `noindex`) |
| `/bangla/calendar`, `/bangla/holiday` | ISR | `1800` | লোকাল ক্যালেন্ডার লজিক / `/api/holidays` | হ্যাঁ | `index, follow` |
| `/bangla/holiday/[slug]` | SSG + ISR (`generateStaticParams`) | `86400` | `/api/holidays`, `/api/holidays/{slug}` | হ্যাঁ (পাতলা ফিল্টারসহ) | শর্তসাপেক্ষ (`word-count.ts`) |
| `/bangladesh/{history,introduction,tourism,establishment,public-figure}` | ISR | `1800` | `/api/{history-bd,intro-bd,tourism-bd,establishment-bd,people}` | হ্যাঁ | `index, follow` |
| `/bangladesh/{...}/[slug]` | SSG + ISR (`generateStaticParams`) | `86400` | `/api/{...}/{slug}`, `/api/creators` | হ্যাঁ (পাতলা ফিল্টারসহ) | শর্তসাপেক্ষ (`<300` শব্দে `noindex`) |
| `/community`, `/community/article`, `/community/question` | Dynamic SSR | `force-dynamic` | `/api/community/posts` | হ্যাঁ (লোকাল) | সার্চ/`page>1`-এ `noindex` |
| `/community/[slug]` | Dynamic SSR | `force-dynamic` | `/api/community/posts/{slug}` | হ্যাঁ (ইন্ডেক্সযোগ্য হলে) | শর্তসাপেক্ষ |
| `/community/create` | Dynamic / Client | - | Client auth | না | `noindex` |
| `/contact/[slug]` | SSG + ISR (`searchParams` থাকায় ডাইনামিক ঝুঁকি) | `86400` | `/api/contacts/categories/{slug}`, `/api/contacts` | শুধু `/contact/police` | সার্চে `noindex` |
| `/converter/*` (১৭টি রুট) & `/pdf-editor` | Static / ISR | `86400` | ক্লায়েন্ট-সাইড ক্যালকুলেশন / কারেন্সি API | হ্যাঁ | `index, follow` |
| `/tools/*` (১০টি রুট) | Static / ISR | `86400` | ক্লায়েন্ট-সাইড (`speed-test` বাদে) | হ্যাঁ | `index, follow` |
| `/international/all-country` | ISR (`searchParams` নির্ভর) | `2592000` | `lib/international/countries.ts` | হ্যাঁ | সার্চ/ফিল্টার/সর্ট/`page>1`-এ `noindex` |
| `/international/country/[slug]` | SSG + ISR (`generateStaticParams`) | `86400` | `lib/international/countries.ts` | হ্যাঁ | শর্তসাপেক্ষ |
| `/international/{calling-codes,world-clock}` | ISR | `86400` / `1800` | `lib/international/countries.ts` | হ্যাঁ | `index, follow` |
| `/international/crypto-forex` | ISR | `60` | `/api/crypto-forex` | হ্যাঁ | `index, follow` |
| `/islam/basic`, `/islam/dowan` & `[slug]` | SSG + ISR (`generateStaticParams`) | `86400` | `/api/islam/basic`, `/api/islam/dowan` | হ্যাঁ | `[slug]` শর্তসাপেক্ষ |
| `/signs/[category]` & `[sign]` | SSG + ISR (`generateStaticParams`) | `86400` | লোকাল/API সাইন ডেটা | শুধু ৪টি ক্যাটাগরি | `[sign]` শর্তসাপেক্ষ |
| `/live-tv` | Static / ISR | `86400` | স্ট্যাটিক ডেটা (`HELPLINES`, চ্যানেল গাইড) | হ্যাঁ (লোকালে) | `index: true` (কিন্তু `robots.ts`-এ ব্লক!) |
| `/search` | Dynamic | - | `/api/search` | না | `noindex` |
| `/ai/chat`, `/messages`, `/settings/*`, `/login`, `/register`, `/offline` | Dynamic / Client | `force-dynamic` / Client | Auth & Private APIs | না | `noindex, nofollow` (লেআউট থেকে) |

---

## ৩. বিস্তারিত অডিট ফলাফল

### বিভাগ ১: SEO অডিট

1. **[High] `robots.txt` ও `sitemap.xml`-এর মধ্যে সরাসরি বিরোধ (`/live-tv`)**
   - **কোথায়:** `app/robots.ts:14`, `app/sitemap.ts:80`, `app/(main)/live-tv/page.tsx:36-39`
   - **প্রমাণ:** `app/robots.ts`-এ `disallow: [..., "/live-tv"]` দেওয়া আছে। অথচ লোকাল `app/sitemap.ts`-এ `"/live-tv"` যুক্ত করা হয়েছে এবং `live-tv/page.tsx`-এ `robots: { index: true, follow: true }` করা হয়েছে।
   - **কেন সমস্যা:** Google Search Console-এ "Indexed, though blocked by robots.txt" এবং সাইটম্যাপ এরর তৈরি হয়।
   - **সুপারিশকৃত সমাধান:** যদি `/live-tv` ইনডেক্স করতে চান (যেহেতু এটি এখন স্ট্যাটিক গাইড ও হেল্পলাইন পেজ), তবে `app/robots.ts` থেকে `"/live-tv"` বাদ দিন; আর ব্লক রাখতে চাইলে `sitemap.ts` থেকে বাদ দিন এবং `noindex` সেট করুন।
   - **আनुमानিক শ্রম:** S

2. **[High] প্রায় প্রতিটি পেজের `<title>`-এ ডাবল ব্র্যান্ডিং (`| তথ্যবক্স | Totthobox`)**
   - **কোথায়:** `app/layout.tsx:77`, `app/(home)/layout.tsx:9`, `app/(main)/layout.tsx:13` এবং ৫০+ `page.tsx` ফাইল।
   - **প্রমাণ:** লাইভ `https://totthobox.com/about-us` এর HTML `<title>`: `আমাদের সম্পর্কে (About Us) | তথ্যবক্স | Totthobox`। লাইভ `/tools/age-calculator`: `স্মার্ট এজ ক্যালকুলেটর - সঠিক বয়স ও বয়সের পার্থক্য হিসাব | তথ্যবক্স | Totthobox` (৭৭ অক্ষর)।
   - **কেন সমস্যা:** টাইটেল অযথা লম্বা হয়ে SERP-এ কেটে যায় এবং ব্র্যান্ড নাম দুইবার দেখায়।
   - **সুপারিশকৃত সমাধান:** প্রতিটি পেজের `title` থেকে `| তথ্যবক্স` ও `| Totthobox` অংশ বাদ দিন অথবা `title: { absolute: "..." }` ব্যবহার করুন।
   - **আনুমানিক শ্রম:** M

3. **[High] `www.totthobox.com` থেকে `totthobox.com`-এ 307 Temporary Redirect ও HSTS `max-age=0`**
   - **কোথায়:** লাইভ DNS/Vercel/Cloudflare ডোমেইন কনফিগারেশন।
   - **প্রমাণ:** `curl -I https://www.totthobox.com/` রিটার্ন করে: `HTTP/1.1 307 Temporary Redirect`, `location: https://totthobox.com/`, `strict-transport-security: max-age=0; includeSubDomains; preload`, `Server: cloudflare`।
   - **কেন সমস্যা:** স্থায়ী ডোমেইন ক্যানোনিকালাইজেশনের জন্য `301` বা `308 Permanent Redirect` প্রয়োজন; `307` লিংক ইকুইটি স্থানান্তর করে না এবং `max-age=0` HSTS প্রি-লোডিং দুর্বল করে।
   - **সুপারিশকৃত সমাধান:** Vercel/Cloudflare ডোমেইন সেটিংসে `www.totthobox.com` → `totthobox.com` রিডাইরেক্টটি `308` বা `301` পার্মানেন্ট করুন।
   - **আনুমানিক শ্রম:** S

4. **[High] লোকাল বনাম লাইভ অমিল: `/community` লাইভে 404**
   - **কোথায়:** `components/Footer.tsx:25`, `app/sitemap.ts:27-29`, লাইভ `https://totthobox.com/community`
   - **প্রমাণ:** `curl -I https://totthobox.com/community` → `HTTP/1.1 404 Not Found` (`X-Matched-Path: /404`)।
   - **কেন সমস্যা:** নতুন কোড ডিপ্লয় না হওয়ায় লাইভ সাইটে কমিউনিটি রুট নেই, অথচ বর্তমান কোডে ফুটার ও সাইটম্যাপে লিংক দেওয়া আছে।
   - **সুপারিশকৃত সমাধান:** আনকমিটেড পরিবর্তনগুলো যাচাই ও কমিট করে প্রোডাকশনে ডিপ্লয় করুন।
   - **আনুমানিক শ্রম:** S

5. **[Medium] হোমপেজে নেস্টেড `<main>` ল্যান্ডমার্ক**
   - **কোথায়:** `app/(home)/layout.tsx:27` ও `app/(home)/page.tsx:137`
   - **প্রমাণ:** `HomeLayout` `<main>` রেন্ডার করে এবং তার ভেতর `HomePage` আবার `<main>` রেন্ডার করে।
   - **কেন সমস্যা:** HTML5 অ্যাক্সেসিবিলিটি ও সেমান্টিক নিয়ম লঙ্ঘন করে (এক পেজে একের বেশি সক্রিয় `<main>` বা নেস্টেড `<main>` থাকা অনুচিত)।
   - **সুপারিশকৃত সমাধান:** `app/(home)/page.tsx:137`-এর `<main>` পরিবর্তন করে `<div>` বা `<section>` করুন।
   - **আনুমানিক শ্রম:** S

6. **[Medium] `sitemap.xml`-এ `<lastmod>` অনুপস্থিতি, পুরোনো স্লাগ ও মিসিং রুট**
   - **কোথায়:** `app/sitemap.ts:289-380`, লাইভ `https://totthobox.com/sitemap.xml`
   - **প্রমাণ:** লাইভ `sitemap.xml`-এ ৪৬৭টি URL-এর মধ্যে মাত্র **৮টি**তে `<lastmod>` আছে। এছাড়া `https://totthobox.com/international/country/land-islands` সাইটম্যাপে আছে, অথচ `config/legacy-redirects.ts:57-60` এটিকে `aland-islands`-এ রিডাইরেক্ট করার রুল রাখে। অন্যদিকে `/signs/[category]/[sign]` ডাইনামিক পেজগুলো সাইটম্যাপে নেই।
   - **কেন সমস্যা:** `<lastmod>` না থাকলে ক্রলার আপডেটেড পেজ দ্রুত শনাক্ত করতে পারে না; রিডাইরেক্ট স্লাগ সাইটম্যাপে থাকলে ক্রল বাজেট নষ্ট হয়।
   - **সুপারিশকৃত সমাধান:** স্ট্যাটিক ও কান্ট্রি রুটে অন্তত রিলিজ/আপডেট তারিখ বা `parseRecordDate` নিশ্চিত করুন, `land-islands` স্লাগ ব্যাকএন্ড/ডেটা থেকে ঠিক করুন এবং সূচীযোগ্য `/signs/[category]/[sign]` পেজ সাইটম্যাপে যোগ করুন।
   - **আনুমানিক শ্রম:** M

7. **[Medium] `app/manifest.ts`-এ ভাঙা/অনিশ্চিত শর্টকাট ও শেয়ার টার্গেট URL**
   - **কোথায়:** `app/manifest.ts:86,97`
   - **প্রমাণ:** `shortcuts`-এ `url: "/contact/emergency"` এবং `share_target`-এ `action: "/share"` আছে, কিন্তু `app/` ডিরেক্টরিতে `/share` রুট নেই এবং `/api/sidebar/contact-categories`-এ শুধু `police` ও `fire-service` আছে (`emergency` নেই)।
   - **কেন সমস্যা:** PWA শর্টকাট বা শেয়ার টার্গেট ব্যবহার করলে ব্যবহারকারী 404 পেজে পড়বে।
   - **সুপারিশকৃত সমাধান:** `/contact/emergency` এর বদলে `/contact/police` বা `/live-tv` দিন এবং `/share` রুট তৈরি করুন অথবা `share_target` সরান।
   - **আনুমানিক শ্রম:** S

8. **[Low] `ArticleStructuredData`-তে `author` সবসময় `Organization` ("Totthobox")**
   - **কোথায়:** `components/seo/ArticleStructuredData.tsx:46-50`
   - **প্রমাণ:** `contributors` প্রপস শুধু `schema.contributor`-এ যায়, কিন্তু `schema.author` সবসময় `{ "@type": "Organization", name: "Totthobox" }` থাকে।
   - **কেন সমস্যা:** Google-এর E-E-A-T এবং Article রিচ রেজাল্ট গাইডলাইন অনুযায়ী প্রকৃত লেখক বা প্রোফাইল থাকলে `Person` author দেওয়া উত্তম।
   - **সুপারিশকৃত সমাধান:** `validContributors.length > 0` হলে `author` হিসেবে প্রথম অবদানকারী `Person` (বা `Organization` + `Person` অ্যারে) দিন।
   - **আনুমানিক শ্রম:** S

---

### বিভাগ ২: Google AdSense পলিসি অডিট

1. **[Critical] EEA/UK/CH কুকি কনসেন্ট (CMP) কার্যকর না হওয়া ও সার্টিফায়েড CMP অনুপস্থিতি**
   - **কোথায়:** `components/CookieSettings.tsx:46-49,91-120`, `app/api/geo/route.ts`, `components/ui/ConsentBanner.tsx`
   - **প্রমাণ:** `CookieSettings.tsx` `document.cookie` থেকে `tb_country` পড়ে, যা শুধু `/api/geo` সেট করে। কিন্তু পুরো কোডবেসে `/api/geo` কোথাও কল করা হয়নি (`Select-String` → ০ ফলাফল)। ফলে `consentRequired` সবসময় `false` থাকে। তাছাড়া এটি কাস্টম ব্যানার—Google AdSense-এর জন্য আবশ্যিক **Google-certified CMP (IAB TCF v2.2)** নয়। পাশাপাশি `components/ui/ConsentBanner.tsx` আরেকটি অব্যবহৃত/ভিন্ন key (`totthobox_cookie_consent`) ব্যবহার করে।
   - **সংশ্লিষ্ট AdSense পলিসি:** *EU User Consent Policy / GDPR & IAB TCF Requirement* (প্রত্যাখ্যানের সম্ভাবনা: **উচ্চ**)।
   - **সুপারিশকৃত সমাধান:** AdSense চালুর আগে একটি Google-certified CMP (যেমন Google Funding Choices বা IAB TCF v2.2 সার্টিফায়েড CMP) যুক্ত করুন, `ConsentBanner.tsx` অব্যবহৃত ফাইলটি পরিষ্কার করুন এবং প্রয়োজন হলে `/api/geo` বা সার্ভার হেডার থেকে দেশ শনাক্ত করুন।
   - **আনুমানিক শ্রম:** M

2. **[High] হোমপেজে `AdSlot` গার্ড বাইপাস এবং গ্লোবাল `adsbygoogle.js` লোডিং**
   - **কোথায়:** `app/(home)/page.tsx:176-183`, `app/layout.tsx:249-256`
   - **প্রমাণ:** `app/(home)/page.tsx` একটি ডিরেক্টরি/লিস্টিং পেজ, কিন্তু সেখানে `<AdSlot pageType="article" contentWords={650} ... />` দেওয়া হয়েছে, যা `AdSlot.tsx:34,50-51`-এর গার্ডকে বাইপাস করে। অন্যদিকে `app/layout.tsx:249-256`-এ `ADSENSE_ENABLED` সত্য হলে পুরো সাইটের `<head>`-এ `adsbygoogle.js` লোড হয়—যার ফলে `/login`, `/search`, `/ai/chat`, `/404`-এর মতো অযোগ্য পেজেও Auto Ads চলার ঝুঁকি থাকে।
   - **সংশ্লিষ্ট AdSense পলিসি:** *Ad placement on navigation/low-content/utility/error screens & Valueless Inventory* (প্রত্যাখ্যানের সম্ভাবনা: **উচ্চ**)।
   - **সুপারিশকৃত সমাধান:** `app/layout.tsx` থেকে গ্লোবাল `<Script id="google-adsense">` সরিয়ে শুধু `DeferredAdSense.tsx`-এর মাধ্যমে যোগ্য পেজে লোড করুন এবং হোমপেজ থেকে `pageType="article"` মিথ্যা প্রপস সরান।
   - **আনুমানিক শ্রম:** S

3. **[High] UGC (কমিউনিটি ও কমেন্ট) সেকশনে Report / Flag বাটন না থাকা ও খালি/স্বল্প কনটেন্ট**
   - **কোথায়:** `components/community/*`, `components/comments/*`, লাইভ `https://admin.totthobox.com/api/community/posts`
   - **প্রমাণ:** `components/community` ও `components/comments`-এ কোনো `report`/`flag` বাটন নেই। লাইভ API-তে কমিউনিটি পোস্ট আছে মাত্র **১টি** (`total: 1`)।
   - **সংশ্লিষ্ট AdSense পলিসি:** *User-Generated Content (UGC) Policy & Low Value / Under Construction Content* (প্রত্যাখ্যানের সম্ভাবনা: **উচ্চ**)।
   - **সুপারিশকৃত সমাধান:** প্রতিটি কমিউনিটি পোস্ট, উত্তর ও মন্তব্যে Report/Flag বাটন যোগ করুন, মডারেশন ওয়ার্কফ্লো নিশ্চিত করুন এবং পর্যাপ্ত মানসম্মত পোস্ট না হওয়া পর্যন্ত `/community`-তে বিজ্ঞাপন বন্ধ রাখুন।
   - **আনুমানিক শ্রম:** M

4. **[Medium] ডুয়া (`islam/dowan`) লিস্টিং ও স্বল্প দৈর্ঘ্যের ধর্মীয় কনটেন্টে সোর্স/রেফারেন্স ঘাটতি**
   - **কোথায়:** `app/(main)/islam/dowan/[slug]/page.tsx`, লাইভ `/api/islam/dowan?per_page=5` ও `/api/islam/dowan/dua-tauba`
   - **প্রমাণ:** API থেকে প্রাপ্ত দোয়া আইটেমগুলোতে শুধু আরবি, উচ্চারণ ও ১-২ লাইনের বাংলা অর্থ আছে (`bangla_fojilot: ""`), কোনো নির্দিষ্ট হাদিস/কোরআন রেফারেন্স ফিল্ড নেই। (যদিও `<300` শব্দের জন্য `noindex` গার্ড আছে, তবুও AdSense রিভিউয়াররা সাইটজুড়ে থিন কনটেন্ট দেখেন)।
   - **সংশ্লিষ্ট AdSense পলিসি:** *Thin / Low Value Content & YMYL / Religious Accuracy* (প্রত্যাখ্যানের সম্ভাবনা: **মধ্যম**)।
   - **সুপারিশকৃত সমাধান:** প্রতিটি দোয়া ও ইসলামিক আর্টিকেলে প্রামাণ্য গ্রন্থের রেফারেন্স (যেমন সহিহ বুখারি/মুসলিম হাদিস নম্বর) এবং বিস্তারিত ফজিলত/ব্যাখ্যা যুক্ত করুন।
   - **আনুমানিক শ্রম:** M (ডেটা এন্ট্রি)

5. **[Medium] `package.json` বিল্ড স্ক্রিপ্টে `generate-ads-txt.mjs` ও লাইভ `ads.txt`-এর ঝুঁকি**
   - **কোথায়:** `package.json:9`, `scripts/generate-ads-txt.mjs:17-31`, `public/ads.txt:1-2`
   - **প্রমাণ:** লাইভ `https://totthobox.com/ads.txt`-এ বর্তমানে `google.com, pub-9522604367420521, DIRECT, f08c47fec0942fa0` আছে। কিন্তু `ADSENSE_ENABLED` বা `ADSENSE_CMP_READY` `true` না হলে পরবর্তী `npm run build` চালানোর সাথে সাথে `generate-ads-txt.mjs` সেটি মুছে কমেন্ট লিখে দেবে।
   - **সংশ্লিষ্ট AdSense পলিসি:** *ads.txt Verification* (প্রত্যাখ্যানের সম্ভাবনা: **মধ্যম**)।
   - **সুপারিশকৃত সমাধান:** পরিবেশ ভেরিয়েবল এবং `ads.txt` ডিপ্লয়মেন্ট স্ট্যাটাস সামঞ্জস্যপূর্ণ রাখুন।
   - **আনুমানিক শ্রম:** S

---

### বিভাগ ৩: পারফরম্যান্স অডিট

> [!NOTE]
> এই পরিবেশে Lighthouse/PageSpeed CLI চালানো হয়নি; তাই LCP, INP, CLS-এর সংখ্যাগত স্কোর **"যাচাই হয়নি"**। তবে লাইভ HTTP পেলোড, `next.config.ts` ও কোডবেস থেকে সুনির্দিষ্ট পারফরম্যান্স ঝুঁকি যাচাই করা হয়েছে।

1. **[High] হোমপেজ ও ইনফো পেজের বিশাল HTML পেলোড (`inlineCss: true` + Tailwind CSS)**
   - **কোথায়:** `next.config.ts:345`, লাইভ `https://totthobox.com/` ও `/bangladesh/history`
   - **প্রমাণ:** লাইভ `curl -I https://totthobox.com/`-এ `Content-Length: 638516` (~638 KB HTML!) এবং `/bangladesh/history`-তে `Content-Length: 729337` (~729 KB HTML!)। `inlineCss: true` পুরো CSS ম্যানিফেস্ট প্রতিটি HTML ডকুমেন্টের শুরুতে ইনলাইন করে দিচ্ছে।
   - **কেন সমস্যা:** প্রতিটি পেজ ভিজিটে বড় HTML ডাউনলোড ও পার্স করতে হয়, যা মোবাইল নেটওয়ার্কে TTFB/FCP/LCP বাড়িয়ে দেয় এবং Edge ক্যাশ ছাড়া সাইজ বড় করে।
   - **সুপারিশকৃত সমাধান:** `inlineCss: true` ছাড়া ও সহ Lighthouse/PageSpeed তুলনা করে দেখুন; অপ্রয়োজনীয় বড় inline CSS কমিয়ে এক্সটার্নাল ক্যাশেবল CSS-এ রাখুন।
   - **আনুমানিক শ্রম:** S

2. **[Medium] ১৭টি জায়গায় `next/image`-এর বদলে কাঁচা `<img>` ট্যাগ ও ৩টি আলাদা আইকন লাইব্রেরি**
   - **কোথায়:** `app/` ও `components/` জুড়ে ১৭টি `<img` ব্যবহার (যেমন `components/international/CountryGrid.tsx:377`); `package.json` (`lucide-react`, `react-icons`, `@heroicons/react`)।
   - **কেন সমস্যা:** কাঁচা `<img>`-এ অটো AVIF/WebP অপটিমাইজেশন বা `sizes` রেসপনসিভনেস থাকে না; একাধিক আইকন ও স্টেট লাইব্রেরি (`swr` + `@tanstack/react-query` + `zustand`) ডুপ্লিকেট বান্ডেল বাড়াতে পারে।
   - **সুপারিশকৃত সমাধান:** `<img>` গুলো ধাপে ধাপে `next/image`-এ রূপান্তর করুন এবং একক আইকন ও ডেটা-ফেচিং লাইব্রেরিতে স্ট্যান্ডার্ডাইজ করুন।
   - **আনুমানিক শ্রম:** M

3. **[Medium] ৪টি ফন্ট ফ্যামিলি ও ৬টি ফন্ট প্রিলোড**
   - **কোথায়:** `app/layout.tsx:17-65`, লাইভ HTML `<link rel="preload" as="font">` (৬টি `.woff2` ফাইল)
   - **প্রমাণ:** `hindSiliguri` (৪ ওয়েট) এবং `notoSansBengali` (৪ ওয়েট) উভয়ই বাংলা ফন্ট হিসেবে লোড হচ্ছে।
   - **কেন সমস্যা:** অতিরিক্ত ফন্ট প্রিলোড মোবাইল নেটওয়ার্কে প্রাথমিক রেন্ডারিং ব্যান্ডউইথ দখল করে।
   - **সুপারিশকৃত সমাধান:** একটি প্রাইমারি বাংলা ফন্ট (`hindSiliguri` বা `notoSansBengali`) এবং প্রয়োজনীয় ২-৩টি ওয়েট (যেমন `400`, `600`, `700`) রাখুন।
   - **আনুমানিক শ্রম:** S

---

### বিভাগ ৪: ক্যাশিং ও ডেটা-ফেচিং অডিট

1. **[Medium] `next.config.ts`-এর `publicPageSources`-এ `/community` ও নতুন পলিসি পেজ বাদ পড়া**
   - **কোথায়:** `next.config.ts:11-30`
   - **প্রমাণ:** `publicPageSources` অ্যারেতে `/authors`, `/cookie-policy`, `/copyright-policy`, `/editorial-policy`, `/community/:path*` নেই। লাইভ `/live-tv`-তে `Cache-Control: public, max-age=0, must-revalidate` দেখা গেছে (`publicPageSources`-এ না থাকায় `s-maxage=86400` হেডার পায়নি)।
   - **সুপারিশকৃত সমাধান:** স্থায়ী পাবলিক পেজ (`/authors`, `/cookie-policy`, `/copyright-policy`, `/editorial-policy`, `/live-tv`) `publicPageSources`-এ যোগ করুন।
   - **আনুমানিক শ্রম:** S

2. **[Medium] `app/sitemap.ts`-এ N+1 কম্যুনিটি ফেচিং ও ব্যাকএন্ড API ক্যাশিং অনুপস্থিতি**
   - **কোথায়:** `app/sitemap.ts:253-278`, লাইভ `https://admin.totthobox.com/api/*`
   - **প্রমাণ:**
     - `sitemap.ts` `/api/community/posts` তালিকা থেকে `body` না পেলে প্রতিটি পোস্টের জন্য আলাদা `/api/community/posts/{slug}` কল করে।
     - লাইভ ব্যাকএন্ড API রেসপন্সে সব এন্ডপয়েন্টেই `Cache-Control: no-cache, private`, `cf-cache-status: DYNAMIC` (TTFB: `132ms–347ms`, gzip/br সক্রিয়)।
     - `/api/intro-bd?per_page=5` ৪৫ KB (লিস্ট এন্ডপয়েন্টে ভারী বডি রিটার্ন করে)।
   - **কেন সমস্যা:** কমিউনিটি পোস্ট বাড়লে `sitemap.ts` পুনর্গঠন ধীর হবে; ব্যাকএন্ড API লেভেলে ক্যাশিংয়ের বিষয়টি **ব্যাকএন্ড রিপোতে আলাদা অডিট দরকার**।
   - **সুপারিশকৃত সমাধান:** ব্যাকএন্ডে লিস্ট এন্ডপয়েন্টে প্রয়োজনীয় ফিল্ড সীমিত করা এবং পাবলিক গেট এন্ডপয়েন্টে Edge/Redis ক্যাশ যোগ করা।
   - **আনুমানিক শ্রম:** M

3. **[Medium] `/contact/[slug]/page.tsx` ও `/international/all-country/page.tsx`-এ `searchParams` ব্যবহার**
   - **কোথায়:** `app/(main)/contact/[slug]/page.tsx:54`, `app/(main)/international/all-country/page.tsx:86`
   - **প্রমাণ:** `revalidate = 86400` থাকলেও `searchParams` পড়া হলে Next.js রিকোয়েস্ট-টাইমে ডাইনামিক রেন্ডারিংয়ে চলে যায়।
   - **সুপারিশকৃত সমাধান:** সার্চ/ফিল্টারিং যথাসম্ভব ক্লায়েন্ট-সাইড বা `/api/search` দিয়ে হ্যান্ডেল করে মূল রুটকে স্ট্যাটিক/ISR রাখা।
   - **আনুমানিক শ্রম:** M

---

### বিভাগ ৫: নিরাপত্তা ও ডেটা স্বাস্থ্য অডিট

1. **[Medium] `Content-Security-Policy` (CSP) হেডার অনুপস্থিতি**
   - **কোথায়:** `next.config.ts:62-90`, লাইভ রেসপন্স হেডার
   - **প্রমাণ:** `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy`, `Permissions-Policy`, `HSTS` আছে, কিন্তু `Content-Security-Policy` নেই।
   - **কেন সমস্যা:** XSS ও অনুমোদনহীন থার্ড-পার্টি স্ক্রিপ্ট ইনজেকশন থেকে সুরক্ষা দুর্বল থাকে।
   - **সুপারিশকৃত সমাধান:** GTM, AdSense ও অরিজিন অনুমোদন দিয়ে ধাপে ধাপে `Content-Security-Policy` (শুরুতে `Report-Only`) চালু করুন।
   - **আনুমানিক শ্রম:** M

2. **[Medium] `/api/backend/[...path]/route.ts` ব্যাকএন্ড ত্রুটি HTTP `200`-এ মাস্ক করা**
   - **কোথায়:** `app/api/backend/[...path]/route.ts:41-45,60-65`
   - **প্রমাণ:** ব্যাকএন্ড সংযোগ ব্যর্থ হলে বা এরর হলে `{ status: 200 }` রিটার্ন করে।
   - **সুপারিশকৃত সমাধান:** `502` / `503` স্ট্যাটাস কোড রিটার্ন করুন যাতে মনিটরিং ও ক্লায়েন্ট এরর হ্যান্ডলিং সঠিকভাবে কাজ করে।
   - **আনুমানিক শ্রম:** S

---

## ৪. কী ভালো আছে (যা বদলানোর দরকার নেই)

- **পাতলা কনটেন্ট গার্ড (`lib/seo/word-count.ts`):** ৩০০ শব্দের কম কনটেন্টে স্বয়ংক্রিয়ভাবে `noindex, follow` এবং সাইটম্যাপ ফিল্টারিং করা হয়েছে।
- **ট্রাস্ট ও পলিসি পেজ সম্পূর্ণ:** `about-us`, `authors`, `contact-us`, `privacy-policy`, `terms-of-service`, `disclaimer`, `editorial-policy`, `corrections-policy`, `cookie-policy`, `copyright-policy` সব পেজ সমৃদ্ধ ও ফুটারে লিংকযুক্ত (`components/Footer.tsx`)।
- **YMYL ডিসক্লেইমার:** `/tools/tax-vat-calculator` ও `/contact/[slug]`-এ স্পষ্ট `<Disclaimer />` ও সরকারি সোর্স উল্লেখ আছে।
- **নিরাপদ ডাউনলোড প্রক্সি ও ইমেজ প্যাটার্ন:** `app/api/download/route.ts` `allowedHosts` ও `image/` MIME টাইপ যাচাই করে SSRF ঠেকায়।
- **অন-ডিমান্ড ক্যাশ ইনভ্যালিডেশন (`app/api/revalidate/route.ts`):** `REVALIDATE_SECRET` দিয়ে সুরক্ষিত `revalidateTag` ও `revalidatePath` সক্রিয় আছে।
- **প্রাইভেট রুট ক্যাশ সুরক্ষা:** `next.config.ts`, `proxy.ts` ও Workbox PWA কনফিগে প্রাইভেট ও API রুটে `no-store` ও `NetworkOnly` সঠিকভাবে প্রয়োগ করা হয়েছে।

---

## ৫. অগ্রাধিকার অ্যাকশন প্ল্যান

### (ক) AdSense আবেদনের আগে অবশ্যই করণীয়
1. **Google-certified CMP (IAB TCF v2.2)** যুক্ত করা এবং `CookieSettings.tsx` / `/api/geo`-এর ভাঙা কুকি লজিক ঠিক করা।
2. `app/layout.tsx` থেকে গ্লোবাল AdSense `<Script>` সরিয়ে শুধু `DeferredAdSense.tsx`-এর মাধ্যমে যোগ্য আর্টিকেল/গাইড পেজে লোড করা।
3. `app/(home)/page.tsx` থেকে `pageType="article"` বাইপাস সরানো।
4. লোকাল আনকমিটেড পরিবর্তনগুলো রিভিউ ও ডিপ্লয় করে লাইভ সাইটে `/community` `404` দূর করা।
5. `app/robots.ts` ও `app/sitemap.ts`-এর `/live-tv` বিরোধ সমাধান করা।
6. কমিউনিটি পোস্ট ও মন্তব্যে **Report / Flag** বাটন যোগ করা।

### (খ) পরের ২ সপ্তাহে
1. সব `page.tsx`-এ ডাবল ব্র্যান্ডিং (`| তথ্যবক্স | Totthobox`) ঠিক করা।
2. `www.totthobox.com` → `totthobox.com` রিডাইরেক্ট `307` থেকে `308/301` করা।
3. `app/(home)/page.tsx`-এর নেস্টেড `<main>` ঠিক করা।
4. `app/manifest.ts`-এর `/contact/emergency` ও `/share` ঠিক করা।
5. `publicPageSources`-এ মিসিং পাবলিক রুটগুলো যোগ করা ও `sitemap.xml`-এর `<lastmod>` ও `land-islands` ঠিক করা।

### (গ) পরে (দীর্ঘমেয়াদী উন্নতি)
1. `inlineCss: true` প্রভাব Lighthouse-এ মাপা ও ফন্ট প্রিলোড সংখ্যা কমানো।
2. ১৭টি কাঁচা `<img>` ট্যাগ `next/image`-এ রূপান্তর।
3. `Content-Security-Policy` হেডার যুক্ত করা।
4. ব্যাকএন্ড রিপোতে API রেসপন্স ক্যাশিং ও পেলোড অপটিমাইজেশন অডিট করা।

---

## ৬. পৃষ্ঠা-ভিত্তিক চেকলিস্ট টেবিল

| রাউট | SEO | AdSense ঝুঁকি | Perf | Cache | মন্তব্য |
| :--- | :---: | :---: | :---: | :---: | :--- |
| `/` | ✓ | **উচ্চ** | মধ্যম | ✓ (ISR 1800) | `AdSlot` গার্ড বাইপাস (`pageType="article"`), নেস্টেড `<main>`, ৬৩৮ KB HTML |
| `/about-us`, `/authors`, `/editorial-policy`, `/privacy-policy`, `/terms-of-service`, `/disclaimer` | ✗ (টাইটেল) | নিম্ন | ✓ | ✓ (ISR 86400) | ডাবল ব্র্যান্ডিং টাইটেল; নীতিমালা ও ট্রাস্ট সিগন্যাল ভালো |
| `/community` & `/community/[slug]` | ✗ (লাইভ 404) | **উচ্চ** | মধ্যম | `force-dynamic` | লাইভ সাইটে এখনো `404`; UGC Report বাটন নেই; মাত্র ১টি পোস্ট |
| `/live-tv` | ✗ (ব্লকড) | মধ্যম | ✓ | `max-age=0` | `robots.ts`-এ ব্লক কিন্তু `index: true` ও লোকাল সাইটম্যাপে; `publicPageSources`-এ নেই |
| `/bangladesh/{...}/[slug]` | ✗ (টাইটেল) | নিম্ন-মধ্যম | মধ্যম | ✓ (ISR 86400) | ডাবল ব্র্যান্ডিং টাইটেল; ৭২৯ KB HTML; `word-count.ts` `noindex` গার্ড আছে |
| `/islam/dowan` & `[slug]` | ✗ (টাইটেল) | মধ্যম | ✓ | ✓ (ISR 86400) | দোয়ায় রেফারেন্স/হাদিস সূত্র অনুপস্থিত; `noindex` গার্ড আছে |
| `/international/all-country` & `/country/[slug]` | ✓ | নিম্ন | মধ্যম | `2592000` / `86400` | `land-islands` স্লাগ সাইটম্যাপে; `searchParams` ব্যবহার |
| `/tools/*` & `/converter/*` | ✗ (টাইটেল) | নিম্ন | মধ্যম | ✓ (ISR 86400) | ডাবল ব্র্যান্ডিং টাইটেল; Tax/VAT-এ ভালো ডিসক্লেইমার; কিছু ভারী লাইব্রেরি |
| `/contact/[slug]` | ✗ (টাইটেল) | নিম্ন | ✓ | `86400` | `searchParams` থাকায় ডাইনামিক হতে পারে; শুধু সরকারি পুলিশ/ফায়ার নম্বর |
| `/messages`, `/ai/chat`, `/settings/*`, `/login` | ✓ (`noindex`) | ✓ (AdSlot নেই) | - | ✓ (`no-store`) | প্রাইভেট রুট সঠিকভাবে `noindex` ও `no-store`; গ্লোবাল AdSense স্ক্রিপ্ট ঝুঁকি |

---

## ৭. যা যাচাই করা যায়নি এবং কেন

1. **Lighthouse / PageSpeed (LCP, INP, CLS, JS/CSS বান্ডেল স্কোর):** **যাচাই হয়নি** — এই টার্মিনাল অডিট সেশনে ব্রাউজার/Lighthouse চালানো হয়নি।
2. **ব্যাকএন্ড (Laravel) সোর্স কোড ও ডাটাবেস কুয়েরি (N+1, ইনডেক্সিং, মডারেশন প্যানেল):** **যাচাই হয়নি — ব্যাকএন্ড রিপোতে আলাদা অডিট দরকার** — ব্যাকএন্ড কোড এই রিপোজিটরিতে নেই; শুধু লাইভ `GET` API TTFB, হেডার ও পেলোড মাপা হয়েছে।
3. **Vercel এনভায়রনমেন্ট ভেরিয়েবল (`ADSENSE_ENABLED`, `ADSENSE_CMP_READY`, `REVALIDATE_SECRET`):** লাইভ HTML-এ `google-adsense-account` দেখা গেছে, তবে ড্যাশবোর্ডের প্রকৃত কনফিগারেশন প্যানেল অ্যাক্সেস ছাড়া নিশ্চিত **যাচাই হয়নি**।
4. **Google Search Console ও Google AdSense ড্যাশবোর্ডের লাইভ স্ট্যাটাস/ক্রল এরর:** **যাচাই হয়নি** — অ্যাক্সেস নেই।
