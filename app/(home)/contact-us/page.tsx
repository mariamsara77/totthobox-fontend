import type { Metadata } from "next";
import ContactClient from "./ContactClient";

export const revalidate = 86400;

export const metadata: Metadata = {
  alternates: { canonical: "https://totthobox.com/contact-us" },
  title: "যোগাযোগ করুন (Contact Us) | তথ্যবক্স",
  description:
    "Totthobox-এর সাথে যোগাযোগ করুন। আপনার যেকোনো জিজ্ঞাসা, মতামত, তথ্যের ভুল সংশোধন বা সাপোর্টের জন্য সরাসরি মেসেজ দিন।",
  openGraph: {
    title: "যোগাযোগ করুন | Totthobox",
    description:
      "Totthobox-এর সাথে যোগাযোগ করুন। আপনার যেকোনো জিজ্ঞাসা, মতামত বা তথ্যের ভুল সংশোধনের জন্য মেসেজ দিন।",
    url: "https://totthobox.com/contact-us",
    siteName: "Totthobox",
    type: "website",
    locale: "bn_BD",
    images: [{ url: "https://totthobox.com/og-image.png", width: 1200, height: 630, alt: "Totthobox" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "যোগাযোগ করুন | Totthobox",
    description:
      "Totthobox-এর সাথে যোগাযোগ করুন। আপনার যেকোনো জিজ্ঞাসা, মতামত বা সাপোর্টের জন্য আমাদের মেসেজ দিন।",
    images: [{ url: "https://totthobox.com/og-image.png", alt: "Totthobox" }],
  },
};

export default function ContactPage() {
  return (
    <div className="space-y-8 pb-12">
      <ContactClient />
      <section
        aria-labelledby="contact-guide-heading"
        className="mx-auto max-w-2xl px-3 sm:px-4 space-y-4 text-sm leading-7 text-zinc-700 dark:text-zinc-300"
      >
        <h2
          id="contact-guide-heading"
          className="text-lg font-semibold text-zinc-900 dark:text-zinc-100"
        >
          কী বিষয়ে কীভাবে যোগাযোগ করবেন?
        </h2>
        <p className="text-zinc-600 dark:text-zinc-400">
          তথ্যবক্সের যেকোনো সেবা, তথ্য সংশোধন বা কারিগরি সহায়তার জন্য উপরের
          যোগাযোগ ফর্মটি ব্যবহার করতে পারেন অথবা সরাসরি{" "}
          <a
            href="mailto:admin@totthobox.com"
            className="font-medium text-indigo-600 underline dark:text-indigo-400"
          >
            admin@totthobox.com
          </a>{" "}
          এবং সম্পাদকীয় বিষয়ের জন্য{" "}
          <a
            href="mailto:editorial@totthobox.com"
            className="font-medium text-indigo-600 underline dark:text-indigo-400"
          >
            editorial@totthobox.com
          </a>{" "}
          ঠিকানায় ইমেইল করতে পারেন।
        </p>
        <ul className="list-disc space-y-2 pl-5 text-zinc-600 dark:text-zinc-400">
          <li>
            <strong>তথ্যের ভুল সংশোধন:</strong> সংশ্লিষ্ট পাতার URL, ভুল অংশ এবং
            সম্ভব হলে যাচাইযোগ্য সরকারি বা প্রাথমিক সূত্রের লিংক উল্লেখ করুন।
          </li>
          <li>
            <strong>কপিরাইট বা DMCA অভিযোগ:</strong> স্বত্বাধিকারের প্রমাণ,
            মূল কাজের সূত্র এবং নির্দিষ্ট URL সহ কপিরাইট নীতিমালা অনুযায়ী লিখুন।
          </li>
          <li>
            <strong>বিজ্ঞাপন ও পার্টনারশিপ:</strong> প্রাসঙ্গিক প্রতিষ্ঠান বা
            সেবার প্রস্তাবনার জন্য বিষয় ও যোগাযোগের বিবরণসহ বার্তা পাঠান।
          </li>
          <li>
            <strong>বাগ বা কারিগরি সমস্যা:</strong> কোন ব্রাউজার ও ডিভাইসে সমস্যা
            হচ্ছে এবং কী ত্রুটি দেখাচ্ছে তা সংক্ষেপে লিখুন।
          </li>
        </ul>
        {/* TODO (OWNER MUST SUPPLY): Add verified response SLA (e.g., "সাধারণত X কর্মদিবসের মধ্যে উত্তর দেওয়া হয়") once confirmed by the owner. */}
      </section>
    </div>
  );
}
