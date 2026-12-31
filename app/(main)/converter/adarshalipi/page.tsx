import type { Metadata } from "next";
import AdorshoLipiConverter from "./AdorshoLipiConverter";
import ToolGuide from "@/components/ToolGuide";
import { adarshalipiConverterGuide } from "@/lib/content/converters/adarshalipi";
import ToolStructuredData from "@/components/seo/ToolStructuredData";
import BreadcrumbStructuredData from "@/components/seo/BreadcrumbStructuredData";

export const revalidate = 86400;

export const metadata: Metadata = {
  alternates: {
    canonical: "https://totthobox.com/converter/adarshalipi",
    languages: {
      "bn-BD": "https://totthobox.com/converter/adarshalipi",
      bn: "https://totthobox.com/converter/adarshalipi",
      "x-default": "https://totthobox.com/converter/adarshalipi",
    },
  },
  title: "উভয়মুখী আদর্শলিপি কনভার্টার - ইউনিকোড ⇄ ANSI",
  description:
    "ইউনিকোড থেকে আদর্শলিপি এবং আদর্শলিপি থেকে ইউনিকোড—উভয়মুখী রিয়েল-টাইম বাংলা লিপি কনভার্সন টুল ও প্রকাশনা নির্দেশিকা।",
  openGraph: {
    title: "উভয়মুখী আদর্শলিপি কনভার্টার - ইউনিকোড ⇄ ANSI",
    description:
      "ইউনিকোড থেকে আদর্শলিপি এবং আদর্শলিপি থেকে ইউনিকোড—উভয়মুখী রিয়েল-টাইম বাংলা লিপি কনভার্সন টুল ও প্রকাশনা নির্দেশিকা।",
    url: "https://totthobox.com/converter/adarshalipi",
    siteName: "Totthobox",
    type: "website",
    locale: "bn_BD",
    images: [{ url: "https://totthobox.com/og-image.png", width: 1200, height: 630, alt: "Totthobox" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "উভয়মুখী আদর্শলিপি কনভার্টার - ইউনিকোড ⇄ ANSI",
    description: "ইউনিকোড থেকে আদর্শলিপি এবং আদর্শলিপি থেকে ইউনিকোড—উভয়মুখী রিয়েল-টাইম বাংলা লিপি কনভার্সন টুল।",
    images: [{ url: "https://totthobox.com/og-image.png", alt: "Totthobox" }],
  },
};

export default function Page() {
  return (
    <div className="max-w-2xl mx-auto px-3 sm:px-4 py-6 sm:py-8 space-y-12">
      <BreadcrumbStructuredData
        items={[
          { name: "হোম", item: "https://totthobox.com" },
          { name: "কনভার্টার", item: "https://totthobox.com/services#converter" },
          { name: "আদর্শলিপি ও বাংলা বর্ণমালা কনভার্টার", item: "https://totthobox.com/converter/adarshalipi" },
        ]}
      />
      <ToolStructuredData
        name="আদর্শলিপি ও বাংলা বর্ণমালা কনভার্টার"
        description="ইউনিকোড থেকে আদর্শলিপি এবং আদর্শলিপি থেকে ইউনিকোড—উভয়মুখী রিয়েল-টাইম বাংলা লিপি কনভার্সন টুল ও প্রকাশনা নির্দেশিকা।"
        url="https://totthobox.com/converter/adarshalipi"
      />
      <AdorshoLipiConverter />
      <ToolGuide guide={adarshalipiConverterGuide} />
    </div>
  );
}
