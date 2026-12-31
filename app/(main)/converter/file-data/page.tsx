import type { Metadata } from "next";
import DataConverter from "@/components/converter/DataConverter";
import ToolGuide from "@/components/ToolGuide";
import ToolSafetyNotice from "@/components/tools/ToolSafetyNotice";
import { fileDataConverterGuide } from "@/lib/content/converters/file-data";
import ToolStructuredData from "@/components/seo/ToolStructuredData";
import BreadcrumbStructuredData from "@/components/seo/BreadcrumbStructuredData";

export const revalidate = 86400;

export const metadata: Metadata = {
  alternates: {
    canonical: "https://totthobox.com/converter/file-data",
    languages: {
      "bn-BD": "https://totthobox.com/converter/file-data",
      bn: "https://totthobox.com/converter/file-data",
      "x-default": "https://totthobox.com/converter/file-data",
    },
  },
  title: "ফাইল ডাটা কনভার্টার — JSON, XML, YAML, CSV",
  description:
    "সহজেই JSON, XML, YAML এবং CSV ফাইল বা টেক্সট ডাটা কনভার্ট করুন। সম্পূর্ণ ব্রাউজার-সাইড সুরক্ষিত ও ফ্রি ডাটা ট্রান্সফর্মেশন টুল।",
  openGraph: {
    title: "ফাইল ডাটা কনভার্টার — JSON, XML, YAML, CSV",
    description:
      "সহজেই JSON, XML, YAML এবং CSV ফাইল বা টেক্সট ডাটা কনভার্ট করুন। সম্পূর্ণ ব্রাউজার-সাইড সুরক্ষিত ও ফ্রি ডাটা ট্রান্সফর্মেশন টুল।",
    url: "https://totthobox.com/converter/file-data",
    siteName: "Totthobox",
    type: "website",
    locale: "bn_BD",
    images: [
      {
        url: "https://totthobox.com/og-image.png",
        width: 1200,
        height: 630,
        alt: "Totthobox",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "ফাইল ডাটা কনভার্টার — JSON, XML, YAML, CSV",
    description:
      "সহজেই JSON, XML, YAML এবং CSV ফাইল বা টেক্সট ডাটা কনভার্ট করুন। সম্পূর্ণ ব্রাউজার-সাইড সুরক্ষিত ও ফ্রি ডাটা ট্রান্সফর্মেশন টুল।",
    images: [{ url: "https://totthobox.com/og-image.png", alt: "Totthobox" }],
  },
};

export default function DataConverterPage() {
  return (
    <div className="max-w-2xl mx-auto px-3 sm:px-4 py-6 sm:py-8 space-y-12">
      <BreadcrumbStructuredData
        items={[
          { name: "হোম", item: "https://totthobox.com" },
          { name: "কনভার্টার", item: "https://totthobox.com/services#converter" },
          { name: "ফাইল ডাটা কনভার্টার", item: "https://totthobox.com/converter/file-data" },
        ]}
      />
      <ToolStructuredData
        name="ফাইল ডাটা কনভার্টার"
        description="সহজেই JSON, XML, YAML এবং CSV ফাইল বা টেক্সট ডাটা কনভার্ট করুন। সম্পূর্ণ ব্রাউজার-সাইড সুরক্ষিত ও ফ্রি ডাটা ট্রান্সফর্মেশন টুল।"
        url="https://totthobox.com/converter/file-data"
      />
      <div className="max-w-2xl mx-auto">
        <DataConverter />
      </div>
      <ToolSafetyNotice title="ডেটা যাচাই নির্দেশিকা">
        <p>
          কেবল অনুমোদিত ডেটা রূপান্তর করুন এবং উৎপাদন বা আনুষ্ঠানিক কাজে
          ব্যবহারের আগে রূপান্তরিত ফরম্যাটের সঠিকতা নিজে যাচাই করে নিন।
        </p>
      </ToolSafetyNotice>
      <ToolGuide guide={fileDataConverterGuide} />
    </div>
  );
}
