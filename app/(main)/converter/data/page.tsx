import type { Metadata } from "next";
import DataStorageConverter from "@/components/converter/DataStorageConverter";
import ToolGuide from "@/components/ToolGuide";
import { dataConverterGuide } from "@/lib/content/converters/data";
import ToolStructuredData from "@/components/seo/ToolStructuredData";
import BreadcrumbStructuredData from "@/components/seo/BreadcrumbStructuredData";

export const revalidate = 86400;

export const metadata: Metadata = {
  alternates: {
    canonical: "https://totthobox.com/converter/data",
    languages: {
      "bn-BD": "https://totthobox.com/converter/data",
      bn: "https://totthobox.com/converter/data",
      "x-default": "https://totthobox.com/converter/data",
    },
  },
  title: "অনলাইন ডাটা স্টোরেজ কনভার্টার - MB, GB, TB, PB",
  description:
    "সহজেই Bit, Byte, KB, MB, GB, TB ও PB কনভার্ট করুন। Totthobox-এর নিখুঁত Data Storage Converter এবং মেমরি পরিমাপের সম্পূর্ণ গাইড।",
  openGraph: {
    title: "অনলাইন ডাটা স্টোরেজ কনভার্টার - MB, GB, TB, PB",
    description:
      "সহজেই MB, GB, TB, PB কনভার্ট করুন। Totthobox-এর নিখুঁত Data Storage Converter ও পূর্ণাঙ্গ মেমরি পরিমাপ গাইড।",
    type: "website",
    locale: "bn_BD",
    siteName: "Totthobox",
    url: "https://totthobox.com/converter/data",
    images: [{ url: "https://totthobox.com/og-image.png", width: 1200, height: 630, alt: "Totthobox" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "অনলাইন ডাটা স্টোরেজ কনভার্টার - MB, GB, TB, PB",
    description: "সহজেই MB, GB, TB, PB কনভার্ট করুন। Totthobox-এর নিখুঁত Data Storage Converter।",
    images: [{ url: "https://totthobox.com/og-image.png", alt: "Totthobox" }],
  },
};

export default function DataStorageConverterPage() {
  return (
    <div className="max-w-2xl mx-auto px-3 sm:px-4 py-6 sm:py-8 space-y-12">
      <BreadcrumbStructuredData
        items={[
          { name: "হোম", item: "https://totthobox.com" },
          { name: "কনভার্টার", item: "https://totthobox.com/services#converter" },
          { name: "ডাটা স্টোরেজ কনভার্টার", item: "https://totthobox.com/converter/data" },
        ]}
      />
      <ToolStructuredData
        name="ডাটা স্টোরেজ কনভার্টার"
        description="সহজেই Bit, Byte, KB, MB, GB, TB ও PB কনভার্ট করুন। Totthobox-এর নিখুঁত Data Storage Converter এবং মেমরি পরিমাপের সম্পূর্ণ গাইড।"
        url="https://totthobox.com/converter/data"
      />
      <div className="max-w-2xl mx-auto">
        <DataStorageConverter />
      </div>
      <ToolGuide guide={dataConverterGuide} />
    </div>
  );
}
