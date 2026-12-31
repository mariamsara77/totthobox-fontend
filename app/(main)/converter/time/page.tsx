import type { Metadata } from "next";
import TimeConverter from "@/components/converter/TimeConverter";
import ToolGuide from "@/components/ToolGuide";
import { timeConverterGuide } from "@/lib/content/converters/time";
import ToolStructuredData from "@/components/seo/ToolStructuredData";
import BreadcrumbStructuredData from "@/components/seo/BreadcrumbStructuredData";

export const revalidate = 86400;

export const metadata: Metadata = {
  alternates: {
    canonical: "https://totthobox.com/converter/time",
    languages: {
      "bn-BD": "https://totthobox.com/converter/time",
      bn: "https://totthobox.com/converter/time",
      "x-default": "https://totthobox.com/converter/time",
    },
  },
  title: "সময় কনভার্টার — সেকেন্ড, মিনিট, ঘণ্টা ও দিন",
  description:
    "সহজেই সেকেন্ড, মিনিট, ঘণ্টা, দিন ও সপ্তাহ কনভার্ট করুন। Totthobox-এর নিখুঁত Time Converter ও প্রজেক্ট ডেডলাইন রূপান্তর নির্দেশিকা।",
  openGraph: {
    title: "সময় কনভার্টার — সেকেন্ড, মিনিট, ঘণ্টা ও দিন",
    description:
      "সহজেই সেকেন্ড, মিনিট, ঘণ্টা, দিন ও সপ্তাহ কনভার্ট করুন। Totthobox-এর নিখুঁত Time Converter ও প্রজেক্ট ডেডলাইন রূপান্তর নির্দেশিকা।",
    type: "website",
    locale: "bn_BD",
    siteName: "Totthobox",
    url: "https://totthobox.com/converter/time",
    images: [{ url: "https://totthobox.com/og-image.png", width: 1200, height: 630, alt: "Totthobox" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "সময় কনভার্টার — সেকেন্ড, মিনিট, ঘণ্টা ও দিন",
    description: "সহজেই সেকেন্ড, মিনিট, ঘণ্টা, দিন ও সপ্তাহ কনভার্ট করুন। Totthobox-এর নিখুঁত Time Converter।",
    images: [{ url: "https://totthobox.com/og-image.png", alt: "Totthobox" }],
  },
};

export default function TimeConverterPage() {
  return (
    <div className="max-w-2xl mx-auto px-3 sm:px-4 py-6 sm:py-8 space-y-12">
      <BreadcrumbStructuredData
        items={[
          { name: "হোম", item: "https://totthobox.com" },
          { name: "কনভার্টার", item: "https://totthobox.com/services#converter" },
          { name: "সময় কনভার্টার", item: "https://totthobox.com/converter/time" },
        ]}
      />
      <ToolStructuredData
        name="সময় কনভার্টার"
        description="সহজেই সেকেন্ড, মিনিট, ঘণ্টা, দিন ও সপ্তাহ কনভার্ট করুন। Totthobox-এর নিখুঁত Time Converter ও প্রজেক্ট ডেডলাইন কনভার্টার নির্দেশিকা।"
        url="https://totthobox.com/converter/time"
      />
      <div className="max-w-2xl mx-auto">
        <TimeConverter />
      </div>
      <ToolGuide guide={timeConverterGuide} />
    </div>
  );
}
