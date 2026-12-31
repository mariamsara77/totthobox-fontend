import type { Metadata } from "next";
import AiTextChecker from "@/components/ai-check/AiTextChecker";
import ToolStructuredData from "@/components/seo/ToolStructuredData";
import ToolGuide from "@/components/ToolGuide";
import ToolSafetyNotice from "@/components/tools/ToolSafetyNotice";
import { aiContentCheckerContent } from "@/lib/content/tools/ai-content-checker";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: "AI কনটেন্ট চেকার - লেখা AI দিয়ে তৈরি কি না যাচাই করুন",
  description:
    "আপনার বাংলা বা ইংরেজি লেখা AI দিয়ে তৈরি কি না তা বিনামূল্যে যাচাই করুন। ধাপে ধাপে বিশ্লেষণ, ঝুঁকির মাত্রা ও লেখা উন্নত করার পরামর্শ পান।",
  alternates: {
    canonical: "https://totthobox.com/tools/ai-content-checker",
    languages: {
      "bn-BD": "https://totthobox.com/tools/ai-content-checker",
      bn: "https://totthobox.com/tools/ai-content-checker",
      "x-default": "https://totthobox.com/tools/ai-content-checker",
    },
  },
  openGraph: {
    title: "AI কনটেন্ট চেকার - লেখা AI দিয়ে তৈরি কি না যাচাই করুন",
    description:
      "আপনার বাংলা বা ইংরেজি লেখা AI দিয়ে তৈরি কি না তা বিনামূল্যে যাচাই করুন। ধাপে ধাপে বিশ্লেষণ ও উন্নত করার পরামর্শ পান।",
    type: "website",
    locale: "bn_BD",
    siteName: "Totthobox",
    url: "https://totthobox.com/tools/ai-content-checker",
    images: [
      {
        url: "https://totthobox.com/og-image.png",
        width: 1200,
        height: 630,
        alt: "Totthobox AI Content Checker",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "AI কনটেন্ট চেকার | তথ্যবক্স",
    description:
      "আপনার বাংলা বা ইংরেজি লেখা AI দিয়ে তৈরি কি না তা বিনামূল্যে যাচাই করুন।",
    images: ["https://totthobox.com/og-image.png"],
  },
};

export default function AiContentCheckerPage() {
  return (
    <>
      <ToolStructuredData
        name="AI কনটেন্ট চেকার"
        description="বাংলা ও ইংরেজি লেখায় AI-সুলভ প্যাটার্ন শনাক্তকরণ, ঝুঁকির মাত্রা নির্ণয় এবং লেখা উন্নত করার পরামর্শদাতা টুল।"
        url="https://totthobox.com/tools/ai-content-checker"
        applicationCategory="UtilityApplication"
        featureList={[
          "বাংলা ও ইংরেজি লেখায় AI সম্ভাবনা যাচাই",
          "ধাপে ধাপে স্তরভিত্তিক বিশ্লেষণ (Layer Breakdown)",
          "লেখা উন্নত করার কার্যকর পরামর্শ",
          "তাৎক্ষণিক শব্দ ও অক্ষর গণনা",
        ]}
      />
      <div className="mx-auto max-w-3xl space-y-6 px-3 py-6 sm:px-4 sm:py-8">
        <header className="space-y-2 text-center">
          <h1 className="text-2xl font-bold text-zinc-900 sm:text-3xl dark:text-zinc-50">
            AI কনটেন্ট চেকার
          </h1>
          <p className="text-sm text-zinc-600 sm:text-base dark:text-zinc-400">
            আপনার লেখাটি AI দিয়ে তৈরি মনে হচ্ছে কি না তা যাচাই করুন এবং নিজের ভাষায় আরও স্বাভাবিক করার পরামর্শ পান।
          </p>
        </header>

        <AiTextChecker />
        <ToolSafetyNotice title="গুরুত্বপূর্ণ ডিসক্লেইমার">
          <p>
            AI কনটেন্ট শনাক্তকরণ একটি সম্ভাব্যতামূলক (probabilistic) ও
            প্যাটার্ন-ভিত্তিক বিশ্লেষণ; এটি কোনো লেখার লেখকত্বের চূড়ান্ত বা
            আইনি প্রমাণ নয়। মানব-লিখিত লেখাতেও কখনো AI-সুলভ স্কোর আসতে পারে।
          </p>
        </ToolSafetyNotice>
        <ToolGuide content={aiContentCheckerContent} />
      </div>
    </>
  );
}
