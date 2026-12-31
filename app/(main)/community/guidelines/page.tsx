import type { Metadata } from "next";
import Link from "next/link";
import { buildAlternates } from "@/lib/seo/metadata-helpers";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: "কমিউনিটি নীতিমালা (Guidelines)",
  description:
    "Totthobox কমিউনিটিতে প্রশ্ন, উত্তর ও নিবন্ধ প্রকাশের নিয়মাবলি, স্প্যাম প্রতিরোধ, মডারেশন এবং নিরাপদ রিপোর্টিং নীতিমালা বিস্তারিত জানুন।",
  alternates: buildAlternates("/community/guidelines"),
  openGraph: {
    title: "কমিউনিটি নীতিমালা | Totthobox",
    description:
      "Totthobox কমিউনিটিতে প্রশ্ন, উত্তর ও নিবন্ধ প্রকাশের নিয়মাবলি, স্প্যাম প্রতিরোধ ও রিপোর্টিং নীতিমালা।",
    url: "https://totthobox.com/community/guidelines",
    siteName: "Totthobox",
    type: "website",
    locale: "bn_BD",
    images: [{ url: "https://totthobox.com/og-image.png", width: 1200, height: 630, alt: "Totthobox" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "কমিউনিটি নীতিমালা | Totthobox",
    description: "Totthobox কমিউনিটির প্রশ্নোত্তর ও নিবন্ধ প্রকাশের নিয়মাবলি।",
    images: [{ url: "https://totthobox.com/og-image.png", alt: "Totthobox" }],
  },
};

export default function CommunityGuidelinesPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-6 px-3 py-8 sm:px-4 sm:py-10">
      <header className="space-y-2 border-b border-zinc-200 pb-4 dark:border-zinc-800">
        <h1 className="text-2xl font-bold text-zinc-900 sm:text-3xl dark:text-zinc-100">
          কমিউনিটি নীতিমালা
        </h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Totthobox কমিউনিটিকে সবার জন্য নিরাপদ, সহায়ক ও তথ্যসমৃদ্ধ রাখতে নিচের নিয়মগুলো অনুসরণ করুন।
        </p>
      </header>

      <section className="space-y-3 text-sm leading-7 text-zinc-700 dark:text-zinc-300">
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
          ১. কী প্রকাশ করা যাবে
        </h2>
        <ul className="list-disc space-y-1.5 pl-5">
          <li>স্পষ্ট, প্রাসঙ্গিক ও তথ্যভিত্তিক প্রশ্ন, উত্তর ও অভিজ্ঞতানির্ভর নিবন্ধ।</li>
          <li>বাংলাদেশ, প্রযুক্তি, শিক্ষা, নাগরিক সেবা বা দৈনন্দিন সমস্যার সহায়ক সমাধান।</li>
        </ul>
      </section>

      <section className="space-y-3 text-sm leading-7 text-zinc-700 dark:text-zinc-300">
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
          ২. যা সম্পূর্ণ নিষিদ্ধ
        </h2>
        <ul className="list-disc space-y-1.5 pl-5">
          <li>স্প্যাম, প্রচারণামূলক লিংক, অনুমোদনহীন অ্যাফিলিয়েট বা জুয়া/বেটিং সংক্রান্ত প্রচার।</li>
          <li>অশ্লীল, বিদ্বেষমূলক, মানহানিকর বা ব্যক্তিগত আক্রমণমূলক মন্তব্য।</li>
          <li>কপিরাইট লঙ্ঘনকারী বা অন্য সাইট থেকে হুবহু কপি করা লেখা।</li>
          <li>ভুয়া, বিভ্রান্তিকর বা ক্ষতিকর চিকিৎসা/আইনি/আর্থিক পরামর্শ।</li>
        </ul>
      </section>

      <section className="space-y-3 text-sm leading-7 text-zinc-700 dark:text-zinc-300">
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
          ৩. মডারেশন ও রিপোর্টিং
        </h2>
        <p>
          নীতিমালা ভঙ্গকারী যেকোনো পোস্ট বা উত্তর সংশ্লিষ্ট{" "}
          <strong>রিপোর্ট</strong> বোতামের মাধ্যমে জানাতে পারেন। অপ্রতুল লেখা বা
          অনুমোদনহীন বাহ্যিক লিংকযুক্ত পোস্ট পর্যালোচনার আগে সার্চ ইনডেক্সের বাইরে রাখা হতে পারে।
        </p>
      </section>

      <div className="pt-2">
        <Link
          href="/community"
          className="text-sm font-semibold text-indigo-600 underline dark:text-indigo-400"
        >
          কমিউনিটিতে ফিরে যান
        </Link>
      </div>
    </div>
  );
}
