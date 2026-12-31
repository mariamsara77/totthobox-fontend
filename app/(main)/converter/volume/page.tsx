import type { Metadata } from "next";
import VolumeConverter from "@/components/converter/VolumeConverter";
import ToolGuide from "@/components/ToolGuide";
import { volumeConverterGuide } from "@/lib/content/converters/volume";
import ToolStructuredData from "@/components/seo/ToolStructuredData";
import BreadcrumbStructuredData from "@/components/seo/BreadcrumbStructuredData";

export const revalidate = 86400;

export const metadata: Metadata = {
  alternates: {
    canonical: "https://totthobox.com/converter/volume",
    languages: {
      "bn-BD": "https://totthobox.com/converter/volume",
      bn: "https://totthobox.com/converter/volume",
      "x-default": "https://totthobox.com/converter/volume",
    },
  },
  title: "আয়তন কনভার্টার — লিটার, CFT, CC ও গ্যালন",
  description:
    "সহজেই লিটার (L), সেফটি (CFT), সিসি (CC), মিলিলিটার ও গ্যালন কনভার্ট করুন। Totthobox-এর নিখুঁত Volume Converter ও নির্মাণকাজের পরিমাপ গাইড।",
  openGraph: {
    title: "আয়তন কনভার্টার — লিটার, CFT, CC ও গ্যালন",
    description:
      "সহজেই লিটার (L), সেফটি (CFT), সিসি (CC), মিলিলিটার ও গ্যালন কনভার্ট করুন। Totthobox-এর নিখুঁত Volume Converter ও নির্মাণকাজের পরিমাপ গাইড।",
    type: "website",
    locale: "bn_BD",
    siteName: "Totthobox",
    url: "https://totthobox.com/converter/volume",
    images: [{ url: "https://totthobox.com/og-image.png", width: 1200, height: 630, alt: "Totthobox" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "আয়তন কনভার্টার — লিটার, CFT, CC ও গ্যালন",
    description: "সহজেই লিটার (L), সেফটি/কিউবিক ফুট (CFT), সিসি (CC), মিলিলিটার এবং গ্যালন কনভার্ট করুন।",
    images: [{ url: "https://totthobox.com/og-image.png", alt: "Totthobox" }],
  },
};

export default function VolumeConverterPage() {
  return (
    <div className="max-w-2xl mx-auto px-3 sm:px-4 py-6 sm:py-8 space-y-12">
      <BreadcrumbStructuredData
        items={[
          { name: "হোম", item: "https://totthobox.com" },
          { name: "কনভার্টার", item: "https://totthobox.com/services#converter" },
          { name: "আয়তন কনভার্টার", item: "https://totthobox.com/converter/volume" },
        ]}
      />
      <ToolStructuredData
        name="আয়তন কনভার্টার"
        description="সহজেই লিটার (L), সেফটি (CFT), সিসি (CC), মিলিলিটার ও গ্যালন কনভার্ট করুন। Totthobox-এর নিখুঁত Volume Converter ও নির্মাণকাজের পরিমাপ গাইড।"
        url="https://totthobox.com/converter/volume"
      />
      <div className="max-w-2xl mx-auto">
        <VolumeConverter />
      </div>
      <ToolGuide guide={volumeConverterGuide} />
    </div>
  );
}
