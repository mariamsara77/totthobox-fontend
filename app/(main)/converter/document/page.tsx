import type { Metadata } from "next";
import AdvancedDocumentConverter from "@/components/tools/AdvancedDocumentConverter";
import ToolGuide from "@/components/ToolGuide";
import ToolSafetyNotice from "@/components/tools/ToolSafetyNotice";
import { documentConverterGuide } from "@/lib/content/converters/document";
import ToolStructuredData from "@/components/seo/ToolStructuredData";
import BreadcrumbStructuredData from "@/components/seo/BreadcrumbStructuredData";

export const revalidate = 86400;

export const metadata: Metadata = {
  alternates: {
    canonical: "https://totthobox.com/converter/document",
    languages: {
      "bn-BD": "https://totthobox.com/converter/document",
      bn: "https://totthobox.com/converter/document",
      "x-default": "https://totthobox.com/converter/document",
    },
  },
  title: "অনলাইন ডকুমেন্ট কনভার্টার ও ফ্রি পিডিএফ টুলস",
  description:
    "ব্রাউজারে নিরাপদে পিডিএফ মার্জ, স্প্লিট, ইমেজ থেকে পিডিএফ ও ডকুমেন্ট রূপান্তর করুন। ১০০% প্রাইভেট, নো আপলোড ও ফ্রি অফিশিয়াল টুল।",
  openGraph: {
    title: "অনলাইন ডকুমেন্ট কনভার্টার ও ফ্রি পিডিএফ টুলস",
    description: "পিডিএফ মার্জ, স্প্লিট ও ডকুমেন্ট রূপান্তরের নিরাপদ ও ফ্রি ব্রাউজার টুল।",
    type: "website",
    url: "https://totthobox.com/converter/document",
    siteName: "Totthobox",
    locale: "bn_BD",
    images: [{ url: "https://totthobox.com/og-image.png", width: 1200, height: 630, alt: "Totthobox" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "অনলাইন ডকুমেন্ট কনভার্টার ও ফ্রি পিডিএফ টুলস",
    description: "পিডিএফ মার্জ, স্প্লিট ও ডকুমেন্ট রূপান্তরের নিরাপদ ও ফ্রি ব্রাউজার টুল।",
    images: [{ url: "https://totthobox.com/og-image.png", alt: "Totthobox" }],
  },
};

export default function DocumentConverterPage() {
  return (
    <div className="max-w-2xl mx-auto px-3 sm:px-4 py-6 sm:py-8 space-y-12">
      <BreadcrumbStructuredData
        items={[
          { name: "হোম", item: "https://totthobox.com" },
          { name: "কনভার্টার", item: "https://totthobox.com/services#converter" },
          { name: "ডকুমেন্ট কনভার্টার", item: "https://totthobox.com/converter/document" },
        ]}
      />
      <ToolStructuredData
        name="ডকুমেন্ট কনভার্টার"
        description="ব্রাউজারে নিরাপদে পিডিএফ মার্জ, স্প্লিট, ইমেজ থেকে পিডিএফ ও ডকুমেন্ট কনভার্টার করুন। ১০০% প্রাইভেট, নো আপলোড ও ফ্রি অফিশিয়াল টুল।"
        url="https://totthobox.com/converter/document"
      />
      <div className="max-w-2xl mx-auto">
        <AdvancedDocumentConverter />
      </div>
      <ToolSafetyNotice title="ব্যবহারের দায়িত্ব ও ডকুমেন্ট সতর্কতা">
        <p>
          শুধুমাত্র আপনার নিজের বা অনুমোদিত ডকুমেন্ট রূপান্তর করুন। কোনো
          অফিসিয়াল, আইনি বা আর্থিক নথি বিকৃত বা জাল করার জন্য ব্যবহার করবেন না।
        </p>
      </ToolSafetyNotice>
      <ToolGuide guide={documentConverterGuide} />
    </div>
  );
}
