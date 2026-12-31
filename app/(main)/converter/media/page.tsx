import type { Metadata } from "next";
import MediaConverter from "@/components/converter/MediaConverter";
import ToolGuide from "@/components/ToolGuide";
import ToolSafetyNotice from "@/components/tools/ToolSafetyNotice";
import { mediaConverterGuide } from "@/lib/content/converters/media";
import ToolStructuredData from "@/components/seo/ToolStructuredData";
import BreadcrumbStructuredData from "@/components/seo/BreadcrumbStructuredData";

export const revalidate = 86400;

export const metadata: Metadata = {
  alternates: {
    canonical: "https://totthobox.com/converter/media",
    languages: {
      "bn-BD": "https://totthobox.com/converter/media",
      bn: "https://totthobox.com/converter/media",
      "x-default": "https://totthobox.com/converter/media",
    },
  },
  title: "মিডিয়া কনভার্টার — MP4, MP3, WAV, WebM",
  description:
    "ব্রাউজারে নিরাপদে অডিও ও ভিডিও কনভার্ট করুন। MP4, WebM, MP3, WAV ও AAC ফরম্যাট সমর্থন। ১০০% প্রাইভেট ভিডিও থেকে অডিও এক্সট্র্যাক্ট গাইড।",
  openGraph: {
    title: "অনলাইন মিডিয়া কনভার্টার - MP4, MP3, WAV, WebM | Totthobox",
    description: "ব্রাউজারে নিরাপদে অডিও ও ভিডিও রূপান্তর এবং এক্সট্র্যাক্ট করার সর্বাধুনিক ফ্রি টুল।",
    url: "https://totthobox.com/converter/media",
    siteName: "Totthobox",
    type: "website",
    locale: "bn_BD",
    images: [{ url: "https://totthobox.com/og-image.png", width: 1200, height: 630, alt: "Totthobox Media Converter" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "অনলাইন মিডিয়া কনভার্টার - MP4, MP3, WebM | Totthobox",
    description: "ব্রাউজারে নিরাপদে অডিও ও ভিডিও রূপান্তর করার ফ্রি টুল।",
    images: [{ url: "https://totthobox.com/og-image.png", alt: "Totthobox" }],
  },
};

export default function MediaConverterPage() {
  return (
    <div className="max-w-2xl mx-auto px-3 sm:px-4 py-6 sm:py-8 space-y-12">
      <BreadcrumbStructuredData
        items={[
          { name: "হোম", item: "https://totthobox.com" },
          { name: "কনভার্টার", item: "https://totthobox.com/services#converter" },
          { name: "মিডিয়া কনভার্টার", item: "https://totthobox.com/converter/media" },
        ]}
      />
      <ToolStructuredData
        name="মিডিয়া কনভার্টার"
        description="ব্রাউজারে নিরাপদে অডিও ও ভিডিও কনভার্ট করুন। MP4, WebM, MP3, WAV ও AAC ফরম্যাট সমর্থন। ১০০% প্রাইভেট ভিডিও থেকে অডিও এক্সট্র্যাক্ট গাইড।"
        url="https://totthobox.com/converter/media"
      />
      <div className="max-w-2xl mx-auto">
        <MediaConverter />
      </div>
      <ToolSafetyNotice title="কপিরাইট ও ব্যবহার নির্দেশিকা">
        <p>
          কেবল আপনার নিজের তৈরি বা বৈধ অনুমোদনপ্রাপ্ত অডিও ও ভিডিও ফাইলই রূপান্তর
          করুন। কপিরাইটযুক্ত বা তৃতীয় পক্ষের স্বত্বাধীন কনটেন্ট অনুমোদন ছাড়া
          রূপান্তর বা বিতরণ করবেন না। রূপান্তর প্রক্রিয়া সরাসরি আপনার ব্রাউজারে
          সম্পন্ন হয়।
        </p>
      </ToolSafetyNotice>
      <ToolGuide guide={mediaConverterGuide} />
    </div>
  );
}
