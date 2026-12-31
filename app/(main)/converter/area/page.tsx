import type { Metadata } from "next";
import AreaConverter from "@/components/converter/AreaConverter";
import ToolGuide from "@/components/ToolGuide";
import { areaConverterGuide } from "@/lib/content/converters/area";
import ToolStructuredData from "@/components/seo/ToolStructuredData";
import BreadcrumbStructuredData from "@/components/seo/BreadcrumbStructuredData";

export const revalidate = 86400;

export const metadata: Metadata = {
  alternates: {
    canonical: "https://totthobox.com/converter/area",
    languages: {
      "bn-BD": "https://totthobox.com/converter/area",
      bn: "https://totthobox.com/converter/area",
      "x-default": "https://totthobox.com/converter/area",
    },
  },
  title: "অনলাইন ক্ষেত্রফল কনভার্টার (Area Converter)",
  description:
    "সহজেই Square Meter, Square Foot, Acre, Hectare কনভার্ট করুন। Totthobox-এর নিখুঁত Area Converter ও প্রমিত ক্ষেত্রফল পরিমাপ গাইড।",
  openGraph: {
    title: "অনলাইন ক্ষেত্রফল কনভার্টার (Area Converter)",
    description:
      "সহজেই Square Meter, Square Foot, Acre, Hectare কনভার্ট করুন। Totthobox-এর নিখুঁত Area Converter ও প্রমিত ক্ষেত্রফল পরিমাপ গাইড।",
    type: "website",
    locale: "bn_BD",
    siteName: "Totthobox",
    url: "https://totthobox.com/converter/area",
    images: [{ url: "https://totthobox.com/og-image.png", width: 1200, height: 630, alt: "Totthobox" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "অনলাইন ক্ষেত্রফল কনভার্টার (Area Converter)",
    description: "সহজেই Square Meter, Square Foot, Acre, Hectare কনভার্ট করুন। Totthobox-এর নিখুঁত Area Converter ও প্রমিত ক্ষেত্রফল পরিমাপ গাইড।",
    images: [{ url: "https://totthobox.com/og-image.png", alt: "Totthobox" }],
  },
};

export default function AreaConverterPage() {
  return (
    <div className="max-w-2xl mx-auto px-3 sm:px-4 py-6 sm:py-8 space-y-12">
      <BreadcrumbStructuredData
        items={[
          { name: "হোম", item: "https://totthobox.com" },
          { name: "কনভার্টার", item: "https://totthobox.com/services#converter" },
          { name: "ক্ষেত্রফল কনভার্টার", item: "https://totthobox.com/converter/area" },
        ]}
      />
      <ToolStructuredData
        name="ক্ষেত্রফল কনভার্টার"
        description="সহজেই Square Meter, Square Foot, Acre, Hectare কনভার্ট করুন। Totthobox-এর নিখুঁত Area Converter ও প্রমিত ক্ষেত্রফল পরিমাপ গাইড।"
        url="https://totthobox.com/converter/area"
      />
      <div className="max-w-2xl mx-auto">
        <AreaConverter />
      </div>
      <ToolGuide guide={areaConverterGuide} />
    </div>
  );
}
