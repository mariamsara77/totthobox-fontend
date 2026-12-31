import type { Metadata } from "next";
import WeightConverter from "@/components/converter/WeightConverter";
import ToolGuide from "@/components/ToolGuide";
import { weightConverterGuide } from "@/lib/content/converters/weight";
import ToolStructuredData from "@/components/seo/ToolStructuredData";
import BreadcrumbStructuredData from "@/components/seo/BreadcrumbStructuredData";

export const revalidate = 86400;

export const metadata: Metadata = {
  alternates: {
    canonical: "https://totthobox.com/converter/weight",
    languages: {
      "bn-BD": "https://totthobox.com/converter/weight",
      bn: "https://totthobox.com/converter/weight",
      "x-default": "https://totthobox.com/converter/weight",
    },
  },
  title: "ওজন কনভার্টার — কেজি, গ্রাম ও পাউন্ড",
  description:
    "সহজেই কেজি (kg), গ্রাম (g), পাউন্ড (lb), আউন্স এবং মেট্রিক টন কনভার্ট করুন। Totthobox-এর নিখুঁত Weight Converter ও ভর রূপান্তর নির্দেশিকা।",
  openGraph: {
    title: "ওজন কনভার্টার — কেজি, গ্রাম ও পাউন্ড",
    description:
      "সহজেই কেজি (kg), গ্রাম (g), পাউন্ড (lb), আউন্স এবং মেট্রিক টন কনভার্ট করুন। Totthobox-এর নিখুঁত Weight Converter ও ভর রূপান্তর নির্দেশিকা।",
    type: "website",
    locale: "bn_BD",
    siteName: "Totthobox",
    url: "https://totthobox.com/converter/weight",
    images: [{ url: "https://totthobox.com/og-image.png", width: 1200, height: 630, alt: "Totthobox" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "ওজন কনভার্টার — কেজি, গ্রাম ও পাউন্ড",
    description: "সহজেই কেজি (kg), গ্রাম (g), পাউন্ড (lb), আউন্স এবং মেট্রিক টন কনভার্ট করুন। Totthobox-এর নিখুঁত Weight Converter।",
    images: [{ url: "https://totthobox.com/og-image.png", alt: "Totthobox" }],
  },
};

export default function WeightConverterPage() {
  return (
    <div className="max-w-2xl mx-auto px-3 sm:px-4 py-6 sm:py-8 space-y-12">
      <BreadcrumbStructuredData
        items={[
          { name: "হোম", item: "https://totthobox.com" },
          { name: "কনভার্টার", item: "https://totthobox.com/services#converter" },
          { name: "ওজন কনভার্টার", item: "https://totthobox.com/converter/weight" },
        ]}
      />
      <ToolStructuredData
        name="ওজন কনভার্টার"
        description="সহজেই কেজি (kg), গ্রাম (g), পাউন্ড (lb), আউন্স এবং মেট্রিক টন কনভার্ট করুন। Totthobox-এর নিখুঁত Weight Converter ও ভর কনভার্টার নির্দেশিকা।"
        url="https://totthobox.com/converter/weight"
      />
      <div className="max-w-2xl mx-auto">
        <WeightConverter />
      </div>
      <ToolGuide guide={weightConverterGuide} />
    </div>
  );
}
