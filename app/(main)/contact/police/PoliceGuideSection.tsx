import Link from "next/link";
import {
  PhoneCall,
  Search,
  ShieldAlert,
  Share2,
  ExternalLink,
  MessageSquareWarning,
  HelpCircle,
  CheckCircle2,
} from "lucide-react";
import type { FAQItem } from "@/components/seo/FAQStructuredData";

export const POLICE_FAQS: FAQItem[] = [
  {
    question: "জরুরি অবস্থায় থানার নম্বরে যোগাযোগ করতে না পারলে কী করব?",
    answer:
      "তাৎক্ষণিক জীবনহানি, অপরাধ বা যেকোনো জরুরি পরিস্থিতিতে দেরি না করে টোল-ফ্রি জাতীয় জরুরি সেবা ৯৯৯ নম্বরে কল করুন। ৯৯৯ ২৪ ঘণ্টা সক্রিয় থাকে এবং আপনার নিকটস্থ থানা বা পুলিশ ইউনিটের সাথে দ্রুত সংযোগ স্থাপন করে দেয়।",
  },
  {
    question: "কীভাবে আমার এলাকার নির্দিষ্ট থানা বা ডিউটি অফিসারের নম্বর খুঁজব?",
    answer:
      "উপরের সার্চ বক্সে থানার নাম, জেলার নাম বা ঠিকানা লিখে খুঁজতে পারেন। এছাড়া বিভাগ, জেলা এবং থানা ড্রপডাউন ফিল্টার ব্যবহার করে ধাপে ধাপে আপনার এলাকার সঠিক পুলিশ স্টেশন, ডিউটি অফিসার, ট্রাফিক বা হাইওয়ে পুলিশের নম্বর বের করা যায়।",
  },
  {
    question: "এই তালিকায় কোন কোন পুলিশ ইউনিটের নম্বর রয়েছে?",
    answer:
      "এখানে বাংলাদেশের ৮টি বিভাগের বিভিন্ন জেলা ও থানার পুলিশ স্টেশন, ডিউটি অফিসার, ট্রাফিক পুলিশ, হাইওয়ে পুলিশ, ডিটেকটিভ ব্রাঞ্চ (DB) এবং রেলওয়ে পুলিশের ১,২৪০টিরও বেশি যোগাযোগ নম্বর ও ঠিকানা সংরক্ষিত রয়েছে।",
  },
  {
    question: "কোনো ফোন নম্বর বন্ধ, ভুল বা পরিবর্তিত পেলে কীভাবে জানাব?",
    answer:
      "প্রশাসনিক বদলি বা নম্বর পরিবর্তনের কারণে কোনো তথ্য অসামঞ্জস্যপূর্ণ মনে হলে আমাদের যোগাযোগ পাতা (/contact-us) অথবা সংশোধন নীতিমালা (/corrections-policy) পেজের মাধ্যমে সঠিক তথ্য পাঠিয়ে সাহায্য করতে পারেন।",
  },
  {
    question: "এই পেজ থেকে কি সরাসরি কল, কপি বা নম্বর শেয়ার করা যায়?",
    answer:
      "হ্যাঁ। প্রতিটি কার্ডে থাকা 'কল করুন' বাটনে ট্যাপ করলে মোবাইল থেকে সরাসরি ডায়াল করা যায়। পাশাপাশি 'কপি' বাটনে নম্বর কপি করে রাখা যায় এবং 'শেয়ার' বাটনের মাধ্যমে প্রয়োজনীয় নম্বরের তথ্য অন্যকে পাঠানো যায়।",
  },
];

export default function PoliceGuideSection() {
  return (
    <section
      aria-label="পুলিশ যোগাযোগ নির্দেশিকা ও সাধারণ জিজ্ঞাসা"
      className="max-w-3xl mx-auto px-3 sm:px-4 space-y-8 pt-4"
    >
      {/* How to find & use filters */}
      <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900/40 p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2.5">
          <Search className="w-5 h-5 text-[var(--accent-ink)] shrink-0" />
          <h2 className="text-lg sm:text-xl font-bold">
            সঠিক পুলিশ স্টেশন বা কর্মকর্তা খুঁজে পাওয়ার উপায়
          </h2>
        </div>
        <p className="text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
          সারা বাংলাদেশের থানা, ডিউটি অফিসার এবং বিশেষায়িত পুলিশ ইউনিটের নম্বর
          দ্রুত খুঁজে পেতে উপরের সার্চ ও ফিল্টার সুবিধা ব্যবহার করুন:
        </p>
        <ul className="space-y-2.5 text-sm text-zinc-700 dark:text-zinc-300">
          <li className="flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 mt-0.5 shrink-0" />
            <span>
              <strong>বিভাগ, জেলা ও থানা ফিল্টার:</strong> প্রথমে বিভাগ নির্বাচন
              করলে সংশ্লিষ্ট জেলার তালিকা দেখাবে এবং জেলা নির্বাচন করলে থানার
              তালিকা সক্রিয় হবে। এভাবে সহজেই নির্দিষ্ট এলাকার থানা আলাদা করা যায়।
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 mt-0.5 shrink-0" />
            <span>
              <strong>সার্চ বক্স:</strong> থানা, এলাকা, জেলা বা পদবির নাম
              (যেমন: <em>ডিউটি অফিসার</em>, <em>শিবপুর</em>, <em>ট্রাফিক</em>)
              লিখে সরাসরি খুঁজতে পারেন।
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 mt-0.5 shrink-0" />
            <span>
              <strong>ইউনিটের ধরণ অনুযায়ী ফিল্টার:</strong> সাধারণ থানার
              পাশাপাশি <em>Traffic Police</em>, <em>Highway Police</em>,{" "}
              <em>Detective Branch</em> ও <em>Railway Police</em> আলাদাভাবে
              দেখার জন্য ধরণ ফিল্টার নির্বাচন করুন।
            </span>
          </li>
        </ul>
      </div>

      {/* Emergency vs Regular Contact */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <article className="rounded-2xl border border-rose-500/25 bg-rose-500/5 p-5 space-y-2.5">
          <div className="flex items-center gap-2">
            <PhoneCall className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0" />
            <h2 className="text-base sm:text-lg font-bold">
              জরুরি মুহূর্তে করণীয়
            </h2>
          </div>
          <p className="text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
            তাৎক্ষণিক বিপদ, ছিনতাই, সড়ক দুর্ঘটনা বা যেকোনো জরুরি পরিস্থিতিতে
            প্রথমে জাতীয় জরুরি সেবা{" "}
            <a
              href="tel:999"
              className="font-bold underline underline-offset-2 text-rose-700 dark:text-rose-300"
            >
              ৯৯৯
            </a>{" "}
            নম্বরে কল করুন। কল করার সময় আপনার বর্তমান অবস্থান (থানা, রাস্তা বা
            পরিচিত ল্যান্ডমার্ক) এবং ঘটনার সংক্ষিপ্ত বিবরণ স্পষ্টভাবে বলুন।
          </p>
        </article>

        <article className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900/40 p-5 space-y-2.5">
          <div className="flex items-center gap-2">
            <Share2 className="w-5 h-5 text-[var(--accent-ink)] shrink-0" />
            <h2 className="text-base sm:text-lg font-bold">
              কল, ইমেইল ও শেয়ার ফিচার
            </h2>
          </div>
          <p className="text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
            প্রতিটি কার্ডে থাকা <strong>কল করুন</strong> বাটনে চাপ দিলে
            মোবাইলের ডায়ালার চালু হবে। প্রদত্ত ইমেইল ঠিকানায় ক্লিক করে আনুষ্ঠানিক
            যোগাযোগ করা যায়। এছাড়া <strong>কপি</strong> ও <strong>শেয়ার</strong>{" "}
            বাটনের মাধ্যমে দ্রুত পরিবারের সদস্য বা সহকর্মীদের কাছে থানার নম্বর
            পাঠানো সম্ভব।
          </p>
        </article>
      </div>

      {/* Accuracy, Sources & Report */}
      <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900/40 p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2.5">
          <ShieldAlert className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
          <h2 className="text-lg sm:text-xl font-bold">
            নম্বরের নির্ভুলতা, তথ্যসূত্র ও সংশোধন
          </h2>
        </div>
        <p className="text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
          এই ডিরেক্টরির নম্বরগুলো বাংলাদেশ পুলিশের প্রকাশিত উন্মুক্ত ডিরেক্টরি
          তথ্য থেকে জনসাধারণের সুবিধার্থে সংকলিত। কর্মকর্তাদের নিয়মিত বদলি বা
          প্রশাসনিক পরিবর্তনের কারণে কোনো মোবাইল নম্বর পরিবর্তিত হতে পারে।
          গুরুত্বপূর্ণ বা আনুষ্ঠানিক কাজে ব্যবহারের আগে সংশ্লিষ্ট ইউনিটের অফিসিয়াল
          ওয়েবসাইট অথবা ৯৯৯-এর মাধ্যমে নম্বরটি যাচাই করে নেওয়ার পরামর্শ দেওয়া
          হচ্ছে।
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <div className="rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-3.5 space-y-1.5">
            <p className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
              অফিসিয়াল তথ্যসূত্র
            </p>
            <a
              href="https://www.police.gov.bd"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--accent-ink)] hover:underline"
            >
              বাংলাদেশ পুলিশ অফিসিয়াল ওয়েবসাইট
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              জাতীয় জরুরি সেবা: ৯৯৯ (টোল-ফ্রি, ২৪/৭)
            </p>
          </div>

          <div className="rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-3.5 space-y-1.5">
            <p className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
              ভুল বা পুরোনো নম্বর রিপোর্ট করুন
            </p>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <Link
                href="/contact-us"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--accent-ink)] hover:underline"
              >
                <MessageSquareWarning className="w-3.5 h-3.5" />
                তথ্য সংশোধনের জন্য যোগাযোগ করুন
              </Link>
              <Link
                href="/corrections-policy"
                className="text-xs text-zinc-600 dark:text-zinc-400 hover:underline"
              >
                সংশোধন নীতিমালা
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* FAQ Section */}
      <div className="space-y-4">
        <div className="flex items-center gap-2.5">
          <HelpCircle className="w-5 h-5 text-[var(--accent-ink)] shrink-0" />
          <h2 className="text-lg sm:text-xl font-bold">
            সচরাচর জিজ্ঞাসিত প্রশ্ন (FAQ)
          </h2>
        </div>
        <div className="space-y-3">
          {POLICE_FAQS.map((faq, idx) => (
            <details
              key={idx}
              className="group rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900/40 p-4 sm:p-5"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm sm:text-base font-semibold text-zinc-900 dark:text-zinc-100">
                <span>{faq.question}</span>
                <span
                  aria-hidden="true"
                  className="text-zinc-500 transition-transform group-open:rotate-180 shrink-0"
                >
                  ▾
                </span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
                {faq.answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
