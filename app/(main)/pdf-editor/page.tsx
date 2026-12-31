import type { Metadata } from "next";
import PdfEditor from "@/components/pdf-editor/PdfEditor";
import ToolSafetyNotice from "@/components/tools/ToolSafetyNotice";
import { buildAlternates } from "@/lib/seo/metadata-helpers";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: "ফ্রি অনলাইন PDF এডিটর (Edit PDF Online)",
  description:
    "ব্রাউজারে সরাসরি PDF এডিট করুন বিনামূল্যে। টেক্সট যোগ, ই-সিগনেচার, পেজ রোটেট, মার্জ ও কনভার্ট করুন সম্পূর্ণ নিরাপদে ও দ্রুত।",
  alternates: buildAlternates("/pdf-editor"),
  openGraph: {
    title: "ফ্রি অনলাইন PDF এডিটর ও PDF টুলস | তথ্যবক্স",
    description:
      "ব্রাউজারে সরাসরি PDF এডিট করুন বিনামূল্যে। টেক্সট যোগ, ই-সিগনেচার, পেজ রোটেট, মার্জ ও কনভার্ট করুন সম্পূর্ণ নিরাপদে।",
    url: "https://totthobox.com/pdf-editor",
    siteName: "Totthobox",
    type: "website",
    locale: "bn_BD",
    images: [{ url: "https://totthobox.com/og-image.png", width: 1200, height: 630, alt: "Totthobox" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "ফ্রি অনলাইন PDF এডিটর ও PDF টুলস | Totthobox",
    description: "ব্রাউজারে সরাসরি PDF এডিট, টেক্সট যোগ ও ই-সিগনেচার করুন বিনামূল্যে।",
    images: [{ url: "https://totthobox.com/og-image.png", alt: "Totthobox" }],
  },
};

export default function PdfEditorPage() {
  return (
    <div className="container mx-auto px-4 py-6 space-y-10">
      <header className="mx-auto w-full max-w-2xl">
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
          ফ্রি অনলাইন PDF এডিটর
        </h1>
        <p className="mt-1 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
          ব্রাউজারে PDF খুলুন, পৃষ্ঠা দেখুন এবং উপলভ্য সম্পাদনা সরঞ্জাম ব্যবহার করুন।
        </p>
      </header>
      <PdfEditor />
      <ToolSafetyNotice title="নিরাপত্তা ও ব্যবহারের শর্তাবলি">
        <p>
          সরকারি নথি, সার্টিফিকেট, জাতীয় পরিচয়পত্র, পাসপোর্ট বা আর্থিক দলিল
          পরিবর্তন, জাল বা বিকৃত করার উদ্দেশ্যে এই টুল ব্যবহার করা সম্পূর্ণ
          নিষিদ্ধ। PDF পঠন ও সম্পাদনা আপনার ব্রাউজারেই (client-side) সম্পন্ন হয়;
          কোনো ফাইল আমাদের সার্ভারে আপলোড করা হয় না।
        </p>
      </ToolSafetyNotice>
      <section
        aria-labelledby="pdf-editor-guide-title"
        className="mx-auto w-full max-w-2xl space-y-6 border-t border-zinc-200 pt-8 dark:border-zinc-800"
      >
        <div className="space-y-3">
          <h2
            id="pdf-editor-guide-title"
            className="text-lg font-semibold text-zinc-900 dark:text-zinc-100"
          >
            PDF এডিটর কীভাবে কাজ করে এবং কী কী সুবিধা রয়েছে
          </h2>
          <p className="text-sm sm:text-base leading-[1.8] text-zinc-600 dark:text-zinc-400">
            তথ্যবক্সের অনলাইন PDF এডিটরটি সরাসরি আপনার ওয়েব ব্রাউজারে চলে। কোড পর্যায়ে এটি ব্রাউজার-ভিত্তিক{" "}
            <code className="text-xs">pdfjs-dist</code> ও <code className="text-xs">pdf-lib</code> লাইব্রেরি ব্যবহার করে PDF পৃষ্ঠা প্রদর্শন এবং সম্পাদিত ফাইল রপ্তানি করে। ফলে ফাইল প্রক্রিয়াকরণের জন্য আলাদা কোনো সার্ভারে PDF আপলোড করার প্রয়োজন হয় না।
          </p>
          <ul className="list-disc space-y-1.5 pl-5 text-sm leading-7 text-zinc-700 dark:text-zinc-300">
            <li>PDF ফাইলের যেকোনো পৃষ্ঠায় নতুন লেখা (Text) ও ইলেকট্রনিক স্বাক্ষর (Signature) যোগ করা।</li>
            <li>গুরুত্বপূর্ণ অংশ হাইলাইট (Highlight) করা এবং ফ্রি-হ্যান্ড অঙ্কন (Draw) যুক্ত করা।</li>
            <li>নির্বাচিত পৃষ্ঠা ঘোরানো (Rotate) এবং পৃষ্ঠার ক্রম যাচাই করা।</li>
            <li>সম্পাদনা শেষে পরিবর্তিত PDF সরাসরি আপনার ডিভাইসে ডাউনলোড করা।</li>
          </ul>
        </div>

        <div className="space-y-2.5">
          <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
            ধাপে ধাপে ব্যবহারের নিয়ম
          </h3>
          <ol className="list-decimal space-y-1.5 pl-5 text-sm leading-7 text-zinc-700 dark:text-zinc-300">
            <li>উপরের নির্ধারিত অংশ থেকে আপনার ডিভাইসে থাকা PDF ফাইলটি নির্বাচন করুন বা ড্র্যাগ করে ছাড়ুন।</li>
            <li>বাম পাশের থাম্বনেইল তালিকা থেকে যে পৃষ্ঠায় কাজ করতে চান সেটি বেছে নিন।</li>
            <li>টুলবার থেকে লেখা, হাইলাইট, ড্র বা স্বাক্ষর টুল নির্বাচন করে প্রয়োজনীয় পরিবর্তন করুন।</li>
            <li>কাজ শেষ হলে ডাউনলোড বাটনে ক্লিক করে নতুন PDF ফাইলটি সংরক্ষণ করুন।</li>
          </ol>
        </div>

        <div className="space-y-2">
          <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
            সীমাবদ্ধতা ও প্রাইভেসি তথ্য
          </h3>
          <p className="text-sm leading-7 text-zinc-600 dark:text-zinc-400">
            সব প্রক্রিয়াকরণ আপনার ব্রাউজারের মেমোরিতে সম্পন্ন হওয়ায় খুব বড় বা শত শত পৃষ্ঠার ভারী PDF ফাইল লোড হতে ডিভাইসভেদে বেশি সময় লাগতে পারে। পাসওয়ার্ড-সুরক্ষিত বা ডিজিটাল-সাইনড নথি সরাসরি সম্পাদনা করা সম্ভব নাও হতে পারে।
          </p>
        </div>

        <div className="space-y-3">
          <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
            সাধারণ জিজ্ঞাসা (FAQ)
          </h3>
          <div className="space-y-3 text-sm leading-7 text-zinc-700 dark:text-zinc-300">
            <div>
              <p className="font-medium text-zinc-900 dark:text-zinc-100">
                ১. আমার PDF ফাইল কি তথ্যবক্সের সার্ভারে সংরক্ষণ করা হয়?
              </p>
              <p className="text-zinc-600 dark:text-zinc-400">
                না। এই এডিটরে ফাইল পড়া ও সংরক্ষণের কাজ ব্রাউজারের ভেতরেই সম্পন্ন হয়; সার্ভারে ফাইল আপলোড বা সংরক্ষণ করা হয় না।
              </p>
            </div>
            <div>
              <p className="font-medium text-zinc-900 dark:text-zinc-100">
                ২. এটি ব্যবহার করতে কি লগইন বা ফি দিতে হয়?
              </p>
              <p className="text-zinc-600 dark:text-zinc-400">
                না, এটি সম্পূর্ণ বিনামূল্যে এবং কোনো অ্যাকাউন্ট ছাড়াই ব্যবহার করা যায়।
              </p>
            </div>
            <div>
              <p className="font-medium text-zinc-900 dark:text-zinc-100">
                ৩. সরকারি সনদ বা আইডি কার্ডের PDF পরিবর্তন করা কি উচিত?
              </p>
              <p className="text-zinc-600 dark:text-zinc-400">
                একেবারেই না। সরকারি নথি, সনদ, জাতীয় পরিচয়পত্র বা আর্থিক দলিল বিকৃত বা জাল করা আইনত দণ্ডনীয় এবং এই টুলে তা সম্পূর্ণ নিষিদ্ধ।
              </p>
            </div>
            <div>
              <p className="font-medium text-zinc-900 dark:text-zinc-100">
                ৪. মোবাইল ব্রাউজারে কি PDF এডিট করা যাবে?
              </p>
              <p className="text-zinc-600 dark:text-zinc-400">
                হ্যাঁ, আধুনিক মোবাইল ও ডেস্কটপ উভয় ব্রাউজারেই ব্যবহার করা যায়, তবে সূক্ষ্ম কাজের জন্য বড় স্ক্রিন সুবিধাজনক।
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-xs leading-6 text-amber-950 dark:border-amber-800/60 dark:bg-amber-950/30 dark:text-amber-100">
          <strong>নিরাপত্তা সতর্কতা:</strong> অনুগ্রহ করে কোনো সরকারি নথি, সার্টিফিকেট, জাতীয় পরিচয়পত্র, পাসপোর্ট বা আর্থিক দলিল জাল বা বিকৃত করার জন্য এই টুল ব্যবহার করবেন না।
        </div>
      </section>
    </div>
  );
}
