import type { Metadata } from "next";
import VelocityConverter from "@/components/converter/VelocityConverter";
import ToolGuide from "@/components/ToolGuide";
import { speedConverterGuide } from "@/lib/content/converters/speed";
import ToolStructuredData from "@/components/seo/ToolStructuredData";
import BreadcrumbStructuredData from "@/components/seo/BreadcrumbStructuredData";

export const revalidate = 86400;

export const metadata: Metadata = {
  alternates: {
    canonical: "https://totthobox.com/converter/speed",
    languages: {
      "bn-BD": "https://totthobox.com/converter/speed",
      bn: "https://totthobox.com/converter/speed",
      "x-default": "https://totthobox.com/converter/speed",
    },
  },
  title: "অনলাইন গতিবেগ কনভার্টার - m/s, km/h, mph, Knots",
  description:
    "সহজেই m/s, km/h, mph এবং Knots কনভার্ট করুন। Totthobox-এর নিখুঁত Velocity Converter ও সড়ক গতিসীমা এবং ঘূর্ণিঝড় বাতাসের বেগ গাইড।",
  openGraph: {
    title: "অনলাইন গতিবেগ কনভার্টার - m/s, km/h, mph, Knots",
    description:
      "সহজেই m/s, km/h, mph এবং Knots কনভার্ট করুন। Totthobox-এর নিখুঁত Velocity Converter ও সড়ক গতিসীমা এবং ঘূর্ণিঝড় বাতাসের বেগ গাইড।",
    type: "website",
    locale: "bn_BD",
    siteName: "Totthobox",
    url: "https://totthobox.com/converter/speed",
    images: [{ url: "https://totthobox.com/og-image.png", width: 1200, height: 630, alt: "Totthobox" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "অনলাইন গতিবেগ কনভার্টার - m/s, km/h, mph, Knots",
    description: "সহজেই m/s, km/h, mph এবং Knots কনভার্ট করুন। Totthobox-এর নিখুঁত Velocity Converter।",
    images: [{ url: "https://totthobox.com/og-image.png", alt: "Totthobox" }],
  },
};

export default function VelocityConverterPage() {
  return (
    <div className="max-w-2xl mx-auto px-3 sm:px-4 py-6 sm:py-8 space-y-12">
      <BreadcrumbStructuredData
        items={[
          { name: "হোম", item: "https://totthobox.com" },
          { name: "কনভার্টার", item: "https://totthobox.com/services#converter" },
          { name: "গতি (Speed) কনভার্টার", item: "https://totthobox.com/converter/speed" },
        ]}
      />
      <ToolStructuredData
        name="গতি (Speed) কনভার্টার"
        description="সহজেই m/s, km/h, mph এবং Knots কনভার্ট করুন। Totthobox-এর নিখুঁত Velocity Converter ও সড়ক গতিসীমা এবং ঘূর্ণিঝড় বাতাসের বেগ গাইড।"
        url="https://totthobox.com/converter/speed"
      />
      <div className="max-w-2xl mx-auto">
        <VelocityConverter />
      </div>
      <ToolGuide guide={speedConverterGuide} />
    </div>
  );
}
