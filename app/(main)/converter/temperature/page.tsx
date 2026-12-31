import type { Metadata } from "next";
import TemperatureConverter from "@/components/converter/TemperatureConverter";
import ToolGuide from "@/components/ToolGuide";
import { temperatureConverterGuide } from "@/lib/content/converters/temperature";
import ToolStructuredData from "@/components/seo/ToolStructuredData";
import BreadcrumbStructuredData from "@/components/seo/BreadcrumbStructuredData";

export const revalidate = 86400;

export const metadata: Metadata = {
  alternates: {
    canonical: "https://totthobox.com/converter/temperature",
    languages: {
      "bn-BD": "https://totthobox.com/converter/temperature",
      bn: "https://totthobox.com/converter/temperature",
      "x-default": "https://totthobox.com/converter/temperature",
    },
  },
  title: "তাপমাত্রা কনভার্টার — °C, °F, Kelvin",
  description:
    "সহজেই Celsius, Fahrenheit এবং Kelvin কনভার্ট করুন। Totthobox-এর নিখুঁত Temperature Converter ও শারীরিক জ্বর ও আবহাওয়া তাপমাত্রা নির্দেশিকা।",
  openGraph: {
    title: "তাপমাত্রা কনভার্টার — °C, °F, Kelvin",
    description:
      "সহজেই Celsius, Fahrenheit এবং Kelvin কনভার্ট করুন। Totthobox-এর নিখুঁত Temperature Converter ও শারীরিক জ্বর ও আবহাওয়া তাপমাত্রা নির্দেশিকা।",
    type: "website",
    locale: "bn_BD",
    siteName: "Totthobox",
    url: "https://totthobox.com/converter/temperature",
    images: [{ url: "https://totthobox.com/og-image.png", width: 1200, height: 630, alt: "Totthobox" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "তাপমাত্রা কনভার্টার — °C, °F, Kelvin",
    description: "সহজেই Celsius, Fahrenheit এবং Kelvin কনভার্ট করুন। Totthobox-এর নিখুঁত Temperature Converter।",
    images: [{ url: "https://totthobox.com/og-image.png", alt: "Totthobox" }],
  },
};

export default function TemperatureConverterPage() {
  return (
    <div className="max-w-2xl mx-auto px-3 sm:px-4 py-6 sm:py-8 space-y-12">
      <BreadcrumbStructuredData
        items={[
          { name: "হোম", item: "https://totthobox.com" },
          { name: "কনভার্টার", item: "https://totthobox.com/services#converter" },
          { name: "তাপমাত্রা কনভার্টার", item: "https://totthobox.com/converter/temperature" },
        ]}
      />
      <ToolStructuredData
        name="তাপমাত্রা কনভার্টার"
        description="সহজেই Celsius, Fahrenheit এবং Kelvin কনভার্ট করুন। Totthobox-এর নিখুঁত Temperature Converter ও শারীরিক জ্বর ও আবহাওয়া তাপমাত্রা নির্দেশিকা।"
        url="https://totthobox.com/converter/temperature"
      />
      <div className="max-w-2xl mx-auto">
        <TemperatureConverter />
      </div>
      <ToolGuide guide={temperatureConverterGuide} />
    </div>
  );
}
