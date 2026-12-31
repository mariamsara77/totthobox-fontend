import type { Metadata } from "next";
import LengthConverter from "@/components/converter/LengthConverter";
import ToolGuide from "@/components/ToolGuide";
import { lengthConverterGuide } from "@/lib/content/converters/length";
import ToolStructuredData from "@/components/seo/ToolStructuredData";
import BreadcrumbStructuredData from "@/components/seo/BreadcrumbStructuredData";

export const revalidate = 86400;

export const metadata: Metadata = {
  alternates: {
    canonical: "https://totthobox.com/converter/length",
    languages: {
      "bn-BD": "https://totthobox.com/converter/length",
      bn: "https://totthobox.com/converter/length",
      "x-default": "https://totthobox.com/converter/length",
    },
  },
  title: "দৈর্ঘ্য কনভার্টার — মিটার, ফুট ও ইঞ্চি",
  description:
    "সহজেই মিটার, সেন্টিমিটার, কিলোমিটার, মাইল, ফুট ও ইঞ্চি কনভার্ট করুন। Totthobox-এর নিখুঁত Length Converter ও উচ্চতা কনভার্টার গাইড।",
  openGraph: {
    title: "অনলাইন দৈর্ঘ্য কনভার্টার - মিটার, কিমি, মাইল, ফুট, ইঞ্চি | Totthobox",
    description:
      "সহজেই মিটার, সেন্টিমিটার, কিলোমিটার, মাইল, ফুট ও ইঞ্চি কনভার্ট করুন। Totthobox-এর নিখুঁত Length Converter ও উচ্চতা কনভার্টার গাইড।",
    type: "website",
    locale: "bn_BD",
    siteName: "Totthobox",
    url: "https://totthobox.com/converter/length",
    images: [{ url: "https://totthobox.com/og-image.png", width: 1200, height: 630, alt: "Totthobox" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "অনলাইন দৈর্ঘ্য কনভার্টার - মিটার, কিমি, মাইল, ফুট, ইঞ্চি | Totthobox",
    description: "সহজেই মিটার (m), সেন্টিমিটার (cm), কিলোমিটার (km), মাইল (mi), ফুট (ft) এবং ইঞ্চি (in) কনভার্ট করুন।",
    images: [{ url: "https://totthobox.com/og-image.png", alt: "Totthobox" }],
  },
};

export default function LengthConverterPage() {
  return (
    <div className="max-w-2xl mx-auto px-3 sm:px-4 py-6 sm:py-8 space-y-12">
      <BreadcrumbStructuredData
        items={[
          { name: "হোম", item: "https://totthobox.com" },
          { name: "কনভার্টার", item: "https://totthobox.com/services#converter" },
          { name: "দৈর্ঘ্য কনভার্টার", item: "https://totthobox.com/converter/length" },
        ]}
      />
      <ToolStructuredData
        name="দৈর্ঘ্য কনভার্টার"
        description="সহজেই মিটার, সেন্টিমিটার, কিলোমিটার, মাইল, ফুট ও ইঞ্চি কনভার্ট করুন। Totthobox-এর নিখুঁত Length Converter ও উচ্চতা কনভার্টার গাইড।"
        url="https://totthobox.com/converter/length"
      />
      <div className="max-w-2xl mx-auto">
        <LengthConverter />
      </div>
      <ToolGuide guide={lengthConverterGuide} />
    </div>
  );
}
