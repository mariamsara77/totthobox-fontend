import type { Metadata } from "next";
import PdfEditor from "@/components/pdf-editor/PdfEditor";

export const revalidate = 86400;

export const metadata: Metadata = {
  alternates: { canonical: "https://totthobox.com/pdf-editor" },
  openGraph: {
    title: "অনলাইন PDF এডিটর ও PDF টুলস | Totthobox",
    description: "ব্রাউজারেই PDF সম্পাদনা ও প্রয়োজনীয় PDF টুল ব্যবহার করুন।",
    url: "https://totthobox.com/pdf-editor",
    siteName: "Totthobox",
    type: "website",
    locale: "bn_BD",
    images: [{ url: "https://totthobox.com/og-image.png", width: 1200, height: 630, alt: "Totthobox" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "অনলাইন PDF এডিটর ও PDF টুলস | Totthobox",
    description: "ব্রাউজারেই PDF সম্পাদনা ও প্রয়োজনীয় PDF টুল ব্যবহার করুন।",
    images: [{ url: "https://totthobox.com/og-image.png", alt: "Totthobox" }],
  },
  title: "ফ্রি অনলাইন PDF এডিটর (Edit PDF Online Free)",
  description:
    "ব্রাউজারে সরাসরি PDF এডিট করুন বিনামূল্যে। টেক্সট যোগ, ই-সিগনেচার, পেজ রোটেট, মার্জ ও কনভার্ট করুন সম্পূর্ণ নিরাপদে ও দ্রুত।",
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
      <section
        aria-labelledby="pdf-editor-guide-title"
        className="mx-auto w-full max-w-2xl space-y-4 border-t border-zinc-200 pt-8 dark:border-zinc-800"
      >
        <h2
          id="pdf-editor-guide-title"
          className="text-lg font-semibold text-zinc-900 dark:text-zinc-100"
        >
          PDF এডিটরের মূল সুবিধাসমূহ ও ব্যবহার নির্দেশিকা
        </h2>
        <p className="text-sm sm:text-base leading-[1.8] text-zinc-600 dark:text-zinc-400">
          এই টুলটি সরাসরি আপনার ব্রাউজারে কাজ করে, ফলে নির্বাচিত PDF ফাইলটি
          সার্ভারে আপলোড না করেই প্রাইভেসি বজায় রেখে সম্পাদনা করা যায়।
        </p>
        <ul className="list-disc space-y-1.5 pl-5 text-sm leading-7 text-zinc-700 dark:text-zinc-300">
          <li>PDF ফাইলের যেকোনো পৃষ্ঠায় নতুন লেখা (Text) ও স্বাক্ষর (Signature) যোগ করা।</li>
          <li>গুরুত্বপূর্ণ অংশ হাইলাইট (Highlight) করা এবং ফ্রি-হ্যান্ড আঁকা (Draw)।</li>
          <li>পৃষ্ঠা ঘোরানো (Rotate) এবং সম্পাদিত PDF সরাসরি ডিভাইসে ডাউনলোড করা।</li>
        </ul>
      </section>
    </div>
  );
}
