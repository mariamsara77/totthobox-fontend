import type { Metadata } from "next";
import ImageConverter from "@/components/tools/AdvancedImageConverter";
import ToolGuide from "@/components/ToolGuide";
import ToolSafetyNotice from "@/components/tools/ToolSafetyNotice";
import { imageConverterGuide } from "@/lib/content/converters/image";
import ToolStructuredData from "@/components/seo/ToolStructuredData";
import BreadcrumbStructuredData from "@/components/seo/BreadcrumbStructuredData";

export const revalidate = 86400;

export const metadata: Metadata = {
  alternates: {
    canonical: "https://totthobox.com/converter/image",
    languages: {
      "bn-BD": "https://totthobox.com/converter/image",
      bn: "https://totthobox.com/converter/image",
      "x-default": "https://totthobox.com/converter/image",
    },
  },
  title: "অনলাইন ইমেজ কনভার্টার — JPG, PNG, WebP, AVIF",
  description:
    "ব্রাউজারে দ্রুত ও নিরাপদে ছবি কনভার্ট করুন। JPG, PNG, WebP, GIF, SVG, AVIF ও ICO ফরম্যাট সমর্থন। ১০০% ফ্রি ও প্রাইভেট ইমেজ কনভার্সন গাইড।",
  openGraph: {
    title: "অনলাইন ইমেজ কনভার্টার - JPG, PNG, WebP, SVG, AVIF | Totthobox",
    description: "ব্রাউজারে নিরাপদে ছবি রূপান্তর, ক্রপ ও কালার অ্যাডজাস্টমেন্ট করার ফ্রি টুল।",
    url: "https://totthobox.com/converter/image",
    type: "website",
    siteName: "Totthobox",
    locale: "bn_BD",
    images: [
      {
        url: "https://totthobox.com/og-image.png",
        width: 1200,
        height: 630,
        alt: "Totthobox Image Converter",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "অনলাইন ইমেজ কনভার্টার - JPG, PNG, WebP | Totthobox",
    description: "ব্রাউজারে নিরাপদে ছবি রূপান্তর ও অপ্টিমাইজেশন করুন।",
    images: [{ url: "https://totthobox.com/og-image.png", alt: "Totthobox" }],
  },
};

export default function ImageConverterPage() {
  return (
    <div className="max-w-2xl mx-auto px-3 sm:px-4 py-6 sm:py-8 space-y-12">
      <BreadcrumbStructuredData
        items={[
          { name: "হোম", item: "https://totthobox.com" },
          { name: "কনভার্টার", item: "https://totthobox.com/services#converter" },
          { name: "ইমেজ কনভার্টার", item: "https://totthobox.com/converter/image" },
        ]}
      />
      <ToolStructuredData
        name="ইমেজ কনভার্টার"
        description="ব্রাউজারে দ্রুত ও নিরাপদে ছবি কনভার্ট করুন। JPG, PNG, WebP, GIF, SVG, AVIF ও ICO ফরম্যাট সমর্থন। ১০০% ফ্রি ও প্রাইভেট ইমেজ কনভার্সন গাইড।"
        url="https://totthobox.com/converter/image"
      />
      <div className="max-w-2xl mx-auto">
        <ImageConverter />
      </div>
      <ToolSafetyNotice title="কপিরাইট ও ব্যবহার নির্দেশিকা">
        <p>
          শুধুমাত্র আপনার নিজের বা ব্যবহারের অনুমতি রয়েছে এমন ছবি রূপান্তর করুন।
          অন্যের স্বত্বাধীন ছবি বা অফিসিয়াল নথির ছবি অনুমোদন ছাড়া পরিবর্তন করবেন
          না।
        </p>
      </ToolSafetyNotice>
      <ToolGuide guide={imageConverterGuide} />
    </div>
  );
}
