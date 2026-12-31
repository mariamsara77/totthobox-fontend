import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import ContactClient from "./ContactClient";
import BreadcrumbStructuredData from "@/components/seo/BreadcrumbStructuredData";

export const revalidate = 86400;

const SITE_URL = "https://totthobox.com";
const CANONICAL_URL = `${SITE_URL}/contact-us`;

export const metadata: Metadata = {
  alternates: {
    canonical: CANONICAL_URL,
    languages: {
      "bn-BD": CANONICAL_URL,
      "x-default": CANONICAL_URL,
    },
  },
  title: "যোগাযোগ করুন — তথ্যবক্স (Totthobox)",
  description:
    "Totthobox-এর সাথে যোগাযোগ করুন। তথ্য সংশোধন, কপিরাইট অভিযোগ, বিজ্ঞাপন, পার্টনারশিপ বা যেকোনো কারিগরি সহায়তার জন্য সরাসরি বার্তা পাঠান।",
  openGraph: {
    title: "যোগাযোগ করুন | Totthobox",
    description:
      "Totthobox-এর সাথে যোগাযোগ করুন। আপনার যেকোনো জিজ্ঞাসা, মতামত বা তথ্যের ভুল সংশোধনের জন্য সরাসরি মেসেজ দিন।",
    url: CANONICAL_URL,
    siteName: "Totthobox",
    type: "website",
    locale: "bn_BD",
    images: [
      {
        url: `${SITE_URL}/og-image.png`,
        width: 1200,
        height: 630,
        alt: "Totthobox",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "যোগাযোগ করুন | Totthobox",
    description:
      "Totthobox-এর সাথে যোগাযোগ করুন। আপনার যেকোনো জিজ্ঞাসা, মতামত বা সহায়তার জন্য আমাদের মেসেজ দিন।",
    images: [{ url: `${SITE_URL}/og-image.png`, alt: "Totthobox" }],
  },
};

export default function ContactPage() {
  const contactPageSchema = {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    name: "যোগাযোগ করুন — Totthobox",
    description:
      "তথ্য সংশোধন, কপিরাইট, বিজ্ঞাপন, পার্টনারশিপ ও সাধারণ সহায়তার জন্য Totthobox-এর সাথে যোগাযোগের পাতা।",
    url: CANONICAL_URL,
    inLanguage: "bn-BD",
    mainEntity: {
      "@type": "Organization",
      name: "Totthobox (তথ্যবক্স)",
      url: SITE_URL,
      email: "admin@totthobox.com",
      address: {
        "@type": "PostalAddress",
        addressLocality: "ঢাকা",
        addressCountry: "BD",
      },
      contactPoint: [
        {
          "@type": "ContactPoint",
          contactType: "customer support",
          email: "admin@totthobox.com",
          availableLanguage: ["bn", "en"],
        },
        {
          "@type": "ContactPoint",
          contactType: "editorial",
          email: "editorial@totthobox.com",
          availableLanguage: ["bn", "en"],
        },
      ],
    },
  };

  return (
    <div className="w-full min-w-0 space-y-6 overflow-x-clip pb-12">
      <BreadcrumbStructuredData
        items={[
          { name: "হোম", item: SITE_URL },
          { name: "যোগাযোগ", item: CANONICAL_URL },
        ]}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(contactPageSchema) }}
      />

      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="mx-auto flex max-w-2xl flex-wrap items-center gap-1.5 px-3 pt-6 text-xs text-zinc-500 dark:text-zinc-400 sm:px-4 sm:text-sm"
      >
        <Link
          href="/"
          className="hover:text-zinc-900 hover:underline dark:hover:text-zinc-100"
        >
          হোম
        </Link>
        <ChevronRight className="size-3.5 shrink-0 opacity-60" aria-hidden="true" />
        <span
          aria-current="page"
          className="font-medium text-zinc-900 dark:text-zinc-100"
        >
          যোগাযোগ
        </span>
      </nav>

      {/* Ad-free utility/contact page */}
      <ContactClient />

      <section
        aria-labelledby="contact-guide-heading"
        className="mx-auto max-w-2xl space-y-4 px-3 text-sm leading-[1.75] text-zinc-700 dark:text-zinc-300 sm:px-4"
      >
        <h2
          id="contact-guide-heading"
          className="text-lg font-bold text-zinc-900 dark:text-zinc-100"
        >
          কী বিষয়ে কীভাবে যোগাযোগ করবেন?
        </h2>
        <p className="text-zinc-600 dark:text-zinc-400">
          তথ্যবক্সের যেকোনো সেবা, তথ্য সংশোধন বা কারিগরি সহায়তার জন্য উপরের
          যোগাযোগ ফর্মটি ব্যবহার করতে পারেন অথবা সরাসরি{" "}
          <a
            href="mailto:admin@totthobox.com"
            className="font-medium text-[var(--accent-ink)] underline"
          >
            admin@totthobox.com
          </a>{" "}
          এবং সম্পাদকীয় বিষয়ের জন্য{" "}
          <a
            href="mailto:editorial@totthobox.com"
            className="font-medium text-[var(--accent-ink)] underline"
          >
            editorial@totthobox.com
          </a>{" "}
          ঠিকানায় ইমেইল করতে পারেন।
        </p>
        <ul className="list-disc space-y-2 pl-5 text-zinc-600 dark:text-zinc-400">
          <li>
            <strong>তথ্যের ভুল সংশোধন:</strong> সংশ্লিষ্ট পাতার URL, ভুল অংশ এবং
            সম্ভব হলে যাচাইযোগ্য সরকারি বা প্রাথমিক সূত্রের লিংক উল্লেখ করুন।
          </li>
          <li>
            <strong>কপিরাইট বা DMCA অভিযোগ:</strong> স্বত্বাধিকারের প্রমাণ,
            মূল কাজের সূত্র এবং নির্দিষ্ট URL সহ কপিরাইট নীতিমালা অনুযায়ী লিখুন।
          </li>
          <li>
            <strong>বিজ্ঞাপন ও পার্টনারশিপ:</strong> প্রাসঙ্গিক প্রতিষ্ঠান বা
            সেবার প্রস্তাবনার জন্য বিষয় ও যোগাযোগের বিবরণসহ বার্তা পাঠান।
          </li>
          <li>
            <strong>বাগ বা কারিগরি সমস্যা:</strong> কোন ব্রাউজার ও ডিভাইসে সমস্যা
            হচ্ছে এবং কী ত্রুটি দেখাচ্ছে তা সংক্ষেপে লিখুন।
          </li>
        </ul>

        {/* Trust Cross-Links */}
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-zinc-200/70 pt-4 text-xs font-medium text-zinc-500 dark:border-zinc-800/70 dark:text-zinc-400 sm:text-sm">
          <Link href="/about-us" className="hover:text-[var(--accent-ink)] hover:underline">
            আমাদের সম্পর্কে
          </Link>
          <Link href="/privacy-policy" className="hover:text-[var(--accent-ink)] hover:underline">
            গোপনীয়তা নীতি
          </Link>
          <Link href="/disclaimer" className="hover:text-[var(--accent-ink)] hover:underline">
            দাবিত্যাগ
          </Link>
          <Link href="/authors" className="hover:text-[var(--accent-ink)] hover:underline">
            তথ্য প্রদানকারীগণ ও লেখকবৃন্দ
          </Link>
        </div>
      </section>
    </div>
  );
}
