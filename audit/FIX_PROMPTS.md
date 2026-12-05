# Totthobox — Critical & High সমস্যার Fix Prompts

এই ফাইলটিতে `./audit/AUDIT_REPORT.md`-এ চিহ্নিত প্রতিটি **Critical** ও **High** সমস্যার জন্য আলাদা, স্বয়ংসম্পূর্ণ Fix Prompt দেওয়া হয়েছে, যাতে পরবর্তী কোডিং এজেন্ট নিরাপদে ও নির্দিষ্ট সীমার মধ্যে কাজ করতে পারে।

---

## Fix Prompt 1: [Critical] EEA/UK/CH কুকি কনসেন্ট (CMP) ও `/api/geo` ঠিক করা

**লক্ষ্য:** EEA/UK/CH ভিজিটরদের জন্য `tb_country` কুকি সঠিকভাবে সেট করা এবং `ConsentBanner.tsx` ডুপ্লিকেট ফাইলটি পরিষ্কার করা (অথবা Google-certified IAB TCF v2.2 CMP ইন্টিগ্রেশন প্রস্তুত করা)।

**যা ঠিক করতে হবে:**
1. `proxy.ts`-এ (বা ক্লায়েন্ট থেকে `/api/geo` একবার কল করে) রেসপন্স কুকিতে `tb_country` সেট নিশ্চিত করুন যাতে `components/CookieSettings.tsx`-এর `readCountry()` রিয়াল কান্ট্রি কোড পায়।
2. অব্যবহৃত ও ভিন্ন স্টোরেজ কী (`totthobox_cookie_consent`) ব্যবহার করা `components/ui/ConsentBanner.tsx` মুছে ফেলুন বা `CookieSettings.tsx`-এর সাথে একীভূত করুন।
3. `app/layout.tsx`-এ `ADSENSE_CMP_READY` ফ্ল্যাগটি তখনই `true` রাখার ডকুমেন্টেশন/গার্ড নিশ্চিত করুন যখন Google-certified IAB TCF CMP যুক্ত থাকবে।

**যা ছুঁতে হবে না:**
- `app/layout.tsx`-এর Google Consent Mode v2-এর ডিফল্ট রিজিয়ন তালিকা (`AT`, `GB`, `CH` ইত্যাদি) বদলাবেন না।
- অন্য কোনো পেজ বা API রাউটে হাত দেবেন না।

---

## Fix Prompt 2: [High] `app/layout.tsx` থেকে গ্লোবাল AdSense স্ক্রিপ্ট ও হোমপেজের `AdSlot` বাইপাস সরানো

**লক্ষ্য:** অযোগ্য পেজগুলোতে (login, search, ai/chat, 404, directory homepage) Google Auto Ads বা বিজ্ঞাপন লোড হওয়া বন্ধ করা।

**যা ঠিক করতে হবে:**
1. `app/layout.tsx` (লাইন ২৪৯-২৫৬) থেকে `<Script id="google-adsense" ... />` সরিয়ে দিন; বিজ্ঞাপন স্ক্রিপ্ট শুধু `components/DeferredAdSense.tsx` ও `components/AdUnit.tsx`-এর মাধ্যমে যোগ্য পেজেই লোড হতে দিন।
2. `app/(home)/page.tsx` (লাইন ১৭২-১৮৪) থেকে `<AdSlot pageType="article" contentWords={650} ... />` অংশটি সরিয়ে দিন অথবা `pageType="listing"` করুন যাতে `AdSlot` গার্ড বাইপাস না হয়।

**যা ছুঁতে হবে না:**
- `components/AdSlot.tsx`-এর `ELIGIBLE_PAGE_TYPES` (`["article", "guide"]`) এবং `contentWords >= 500` শর্ত শিথিল করবেন না।

---

## Fix Prompt 3: [High] `robots.ts` ও `sitemap.ts`-এর `/live-tv` বিরোধ সমাধান

**লক্ষ্য:** Search Console-এর "Indexed, though blocked by robots.txt" সমস্যা দূর করা।

**যা ঠিক করতে হবে:**
- (বিকল্প ক — যদি `/live-tv` ইনডেক্স করতে চান): `app/robots.ts` (লাইন ১৪ ও ৪৯)-এর `disallow` তালিকা থেকে `"/live-tv"` সরিয়ে দিন।
- (বিকল্প খ — যদি `/live-tv` ব্লক রাখতে চান): `app/sitemap.ts` (লাইন ৮০) থেকে `"/live-tv"` বাদ দিন এবং `app/(main)/live-tv/page.tsx` (লাইন ৩৬-৩৯)-এ `robots: { index: false, follow: true }` করুন।

**যা ছুঁতে হবে না:**
- `app/robots.ts`-এর প্রাইভেট ডিসঅ্যালাও পাথ (`/api/`, `/auth/`, `/settings/`, `/ai/`, `/messages/`, `/offline`) বদলাবেন না।

---

## Fix Prompt 4: [High] সব পেজের `<title>`-এ ডাবল ব্র্যান্ডিং (`| তথ্যবক্স | Totthobox`) সমাধান

**লক্ষ্য:** প্রতিটি পেজের `<title>`-এ একবারই ব্র্যান্ড নাম রাখা এবং দৈর্ঘ্য ~৬০ অক্ষরের মধ্যে রাখা।

**যা ঠিক করতে হবে:**
1. যেসব `page.tsx` ফাইলে `title` স্ট্রিংয়ের শেষে `| তথ্যবক্স` বা `| Totthobox` লেখা আছে, সেখান থেকে ওই অংশটুকু সরিয়ে দিন যাতে `app/layout.tsx`-এর `template: "%s | Totthobox"` সঠিকভাবে একবারই ব্র্যান্ড নাম যোগ করে (অথবা নির্দিষ্ট পেজে `title: { absolute: "..." }` ব্যবহার করুন)।
2. `openGraph.title` ও `twitter.title`-এ আলাদাভাবে প্রয়োজনমতো ব্র্যান্ড নাম রাখুন।

**যা ছুঁতে হবে না:**
- কোনো পেজের `alternates.canonical`, `robots` বা JSON-LD স্ট্রাকচার্ড ডেটা বদলাবেন না।

---

## Fix Prompt 5: [High] কমিউনিটি পোস্ট ও মন্তব্যে Report / Flag UI যোগ করা

**লক্ষ্য:** Google AdSense-এর UGC (User-Generated Content) পলিসি অনুযায়ী ব্যবহারকারীদের জন্য অপব্যবহার/স্প্যাম রিপোর্ট করার সুবিধা যুক্ত করা।

**যা ঠিক করতে হবে:**
1. `components/community/PostDetailClient.tsx` ও `components/comments/CommentItem.tsx`-এ একটি "রিপোর্ট করুন" (Report) বাটন ও সহজ কারণ নির্বাচনের মডেল/অ্যাকশন যোগ করুন।
2. রিপোর্ট সাবমিশন `/api/backend/...` বা নতুন নির্দিষ্ট API রুটে পাঠান (ব্যাকএন্ড এন্ডপয়েন্ট না থাকলে টোস্ট/ফিডব্যাক সহ নিরাপদ হ্যান্ডলিং রাখুন)।

**যা ছুঁতে হবে না:**
- `PostDetailClient.tsx`-এর বিদ্যমান ভোট, উত্তর গ্রহণ বা কমেন্ট রেন্ডারিং লজিক ভাঙবেন না।

---

## Fix Prompt 6: [High] `www.totthobox.com` → `totthobox.com` 307 থেকে 308/301 পার্মানেন্ট রিডাইরেক্ট ও লাইভ ডিপ্লয়মেন্ট সিঙ্ক

**লক্ষ্য:** ডোমেইন ক্যানোনিকালাইজেশন পার্মানেন্ট করা এবং লোকাল ও লাইভ কোডের অমিল (`/community` 404) দূর করা।

**যা ঠিক করতে হবে:**
1. Vercel ড্যাশবোর্ডে (Domains সেটিংস) বা `vercel.json`-এ `www.totthobox.com` → `https://totthobox.com` রিডাইরেক্টটি `308 Permanent Redirect` (বা Cloudflare Page Rule/Redirect Rule-এ `301`) হিসেবে কনফিগার করুন।
2. লোকাল রিপোর আনকমিটেড পরিবর্তনগুলো রিভিউ, `npm run lint` ও `npm run build` পাস করে প্রোডাকশনে ডিপ্লয় করুন।

**যা ছুঁতে হবে না:**
- `config/legacy-redirects.ts`-এর ৩৯টি লিগ্যাসি রিডাইরেক্ট রুল পরিবর্তন করবেন না।
