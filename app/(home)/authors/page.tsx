import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck, Users, Mail, FileCheck2 } from "lucide-react";
import { PageContainer } from "@/components/layout";
import BreadcrumbStructuredData from "@/components/seo/BreadcrumbStructuredData";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: "কমিউনিটি অবদান ও সম্পাদকীয় প্রক্রিয়া",
  description:
    "তথ্যবক্স একটি কমিউনিটি-চালিত তথ্য প্ল্যাটফর্ম। কীভাবে আমাদের কনটেন্ট তৈরি হয়, কীভাবে অবদানকারীর নাম দেখানো হয় এবং কীভাবে তথ্যে অবদান রাখবেন তা জানুন।",
  alternates: {
    canonical: "https://totthobox.com/authors",
    languages: {
      "bn-BD": "https://totthobox.com/authors",
      bn: "https://totthobox.com/authors",
      "x-default": "https://totthobox.com/authors",
    },
  },
  openGraph: {
    title: "কমিউনিটি অবদান ও সম্পাদকীয় প্রক্রিয়া",
    description:
      "তথ্যবক্স একটি কমিউনিটি-চালিত তথ্য প্ল্যাটফর্ম। কনটেন্ট সাধারণ ব্যবহারকারীদের অবদানে তৈরি হয় এবং প্রতিটি পেজে অবদানকারীদের নাম প্রদর্শিত হয়।",
    url: "https://totthobox.com/authors",
    siteName: "Totthobox",
    type: "website",
    locale: "bn_BD",
    images: [
      {
        url: "https://totthobox.com/og-image.png",
        width: 1200,
        height: 630,
        alt: "Totthobox Community Contributors",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "কমিউনিটি অবদান ও সম্পাদকীয় প্রক্রিয়া",
    description:
      "তথ্যবক্স একটি কমিউনিটি-চালিত তথ্য প্ল্যাটফর্ম। প্রতিটি পেজে প্রকৃত অবদানকারীদের প্রোফাইল দেখানো হয়।",
    images: [{ url: "https://totthobox.com/og-image.png", alt: "Totthobox" }],
  },
};

export default function AuthorsPage() {
  return (
    <PageContainer className="py-6 sm:py-10 space-y-10">
      <BreadcrumbStructuredData
        items={[
          { name: "হোম", item: "https://totthobox.com" },
          {
            name: "অবদানকারী ও সম্পাদকীয় প্রক্রিয়া",
            item: "https://totthobox.com/authors",
          },
        ]}
      />

      {/* Header */}
      <header className="space-y-3 text-center sm:text-left border-b border-zinc-200 dark:border-zinc-800 pb-8">
        <p className="text-xs font-medium text-[var(--accent-ink)]">
          স্বচ্ছতা ও কমিউনিটি অবদান
        </p>
        <h1 className="text-2xl sm:text-4xl font-semibold text-zinc-900 dark:text-zinc-50">
          তথ্যবক্সের অবদানকারী ও তথ্য প্রক্রিয়া
        </h1>
        <p className="text-xs sm:text-sm md:text-base text-zinc-600 dark:text-zinc-400 max-w-3xl leading-relaxed">
          তথ্যবক্স একটি কমিউনিটি-চালিত তথ্য প্ল্যাটফর্ম। আমাদের কনটেন্ট প্রকৃত
          ব্যবহারকারী ও কমিউনিটি সদস্যদের অবদানে তৈরি হয় এবং প্রতিটি তথ্য পেজে
          সংশ্লিষ্ট অবদানকারীদের নাম ও প্রোফাইল দেখানো হয়।
        </p>
      </header>

      {/* How Content Works */}
      <section
        className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6"
        aria-label="কনটেন্ট তৈরির প্রক্রিয়া"
      >
        <article className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-[var(--surface-card)] p-5 sm:p-6 space-y-3">
          <div className="flex items-center gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <Users className="size-5" aria-hidden="true" />
            </div>
            <h2 className="text-base sm:text-lg font-bold text-zinc-900 dark:text-zinc-100">
              প্রকৃত অবদানকারী তালিকা
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
            প্রতিটি তথ্য পেজের শীর্ষে ও নিচে শুধুমাত্র সেই পেজে প্রকৃতপক্ষে
            অবদান রাখা নিবন্ধিত সদস্যদের নাম ও প্রোফাইল লিংক যুক্ত করা হয়।
            কোনো কাল্পনিক বা জেনেরিক লেখকের নাম ব্যবহার করা হয় না।
          </p>
        </article>

        <article className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-[var(--surface-card)] p-5 sm:p-6 space-y-3">
          <div className="flex items-center gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
              <FileCheck2 className="size-5" aria-hidden="true" />
            </div>
            <h2 className="text-base sm:text-lg font-bold text-zinc-900 dark:text-zinc-100">
              তথ্য সংশোধন ও নীতিমালা
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
            তথ্য কমিউনিটি অবদানকারীদের কাছ থেকে আসে এবং সম্পাদকীয় দল প্রকাশের
            আগে ও পরে প্রদত্ত তথ্য পর্যালোচনা করে। কোনো তথ্যে ভুল বা অসংগতি
            দেখলে যে কেউ সংশোধনের অনুরোধ জানাতে পারেন।
          </p>
        </article>
      </section>

      {/* Editorial Structure */}
      <section
        className="space-y-4 rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-[var(--surface-card)] p-5 sm:p-6"
        aria-label="সম্পাদকীয় কাঠামো"
      >
        <h2 className="text-base sm:text-lg font-bold text-zinc-900 dark:text-zinc-100">
          সম্পাদকীয় কাঠামো ও প্রকাশনা নীতি
        </h2>
        <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
          তথ্যবক্সের কনটেন্ট ব্যবস্থাপনা তিনটি ধাপে পরিচালিত হয়: (১) কমিউনিটি অবদানকারী ও নিবন্ধিত সদস্যদের জমা দেওয়া তথ্য, (২) সম্পাদকীয় দলের প্রাথমিক যাচাই ও বিন্যাস, এবং (৩) পাঠকের মতামত ও সংশোধন অনুরোধের ভিত্তিতে নিয়মিত হালনাগাদ।
        </p>
        <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
          কোনো তথ্য পেজে যদি নির্দিষ্ট লেখক বা অবদানকারীর তথ্য ডেটাবেসে সংরক্ষিত থাকে, তবে সেই পেজেই তার নাম ও প্রোফাইল লিংক দেখানো হয়। ডেটা না থাকলে কোনো কাল্পনিক লেখকের নাম বা খালি কার্ড প্রদর্শন করা হয় না; কেবল &quot;Totthobox সম্পাদকীয় দল&quot; উল্লেখ থাকে।
        </p>
        <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
          ধর্মীয় বিধান, কর-আইন বা চিকিৎসা সংক্রান্ত বিষয়ে তথ্যবক্সের তথ্য কেবল প্রাথমিক পরিচিতি ও শিক্ষামূলক উদ্দেশ্যে প্রকাশিত হয়। প্রতিটি পাতার নিচে ভুল জানানোর ও নীতিমালা দেখার সরাসরি লিংক যুক্ত থাকে, যাতে যেকোনো পাঠক স্বচ্ছভাবে তথ্যের মান উন্নয়নে ভূমিকা রাখতে পারেন।
        </p>
      </section>

      {/* Call to action & Policies */}
      <section className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-zinc-400/10 p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-base font-bold text-zinc-900 dark:text-zinc-100">
            কন্ট্রিবিউটর হতে চান বা তথ্যে ভুল পেয়েছেন?
          </h2>
          <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400">
            আমাদের সাথে যোগাযোগ করুন অথবা সম্পাদকীয় ও সংশোধন নীতিমালা দেখুন।
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/contact-us"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-[var(--accent-foreground)] hover:bg-[var(--accent-hover)] transition-colors"
          >
            <Mail className="size-3.5" aria-hidden="true" />
            <span>যোগাযোগ করুন</span>
          </Link>
          <Link
            href="/editorial-policy"
            className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-300 dark:border-zinc-700 px-3.5 py-2 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200/50 dark:hover:bg-zinc-800 transition-colors"
          >
            <ShieldCheck className="size-3.5" aria-hidden="true" />
            <span>সম্পাদকীয় নীতিমালা</span>
          </Link>
          <Link
            href="/corrections-policy"
            className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-300 dark:border-zinc-700 px-3.5 py-2 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200/50 dark:hover:bg-zinc-800 transition-colors"
          >
            <span>সংশোধন নীতিমালা</span>
          </Link>
        </div>
      </section>
    </PageContainer>
  );
}
