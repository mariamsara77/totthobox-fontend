import type { Metadata } from "next";
import TaxVatClient from "./TaxVatClient";
import ToolStructuredData from "@/components/seo/ToolStructuredData";
import ToolGuide from "@/components/ToolGuide";
import Disclaimer from "@/components/Disclaimer";
import { taxVatCalculatorContent } from "@/lib/content/tools/tax-vat-calculator";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: "বাংলাদেশ আয়কর ও ভ্যাট ক্যালকুলেটর (NBR Tax & VAT) | তথ্যবক্স",
  description:
    "সর্বশেষ এনবিআর আয়কর স্ল্যাব ও নিয়ম অনুযায়ী ব্যক্তিগত আয়কর, বিনিয়োগ কর রেয়াত এবং পণ্য বা সেবার ভ্যাট (VAT) সহজে ও নির্ভুলভাবে হিসাব করুন।",
  alternates: { canonical: "https://totthobox.com/tools/tax-vat-calculator" },
  openGraph: {
    title: "বাংলাদেশ আয়কর ও ভ্যাট ক্যালকুলেটর | Totthobox",
    description: "NBR নিয়ম অনুযায়ী ব্যক্তিগত বার্ষিক আয়কর, বিনিয়োগ রেয়াত ও ভ্যাটের সহজ অনলাইন হিসাব।",
    type: "website",
    url: "https://totthobox.com/tools/tax-vat-calculator",
    siteName: "Totthobox",
    locale: "bn_BD",
    images: [{ url: "https://totthobox.com/og-image.png", width: 1200, height: 630, alt: "Totthobox Tax Calculator" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "বাংলাদেশ আয়কর ও ভ্যাট ক্যালকুলেটর | Totthobox",
    description: "এনবিআর নিয়ম অনুযায়ী আয়কর ও ভ্যাট হিসাবের নির্ভরযোগ্য টুল।",
    images: [{ url: "https://totthobox.com/og-image.png", alt: "Totthobox" }],
  },
};

export default function TaxVatPage() {
  return (
    <>
      <ToolStructuredData
        name="বাংলাদেশ আয়কর ও ভ্যাট ক্যালকুলেটর"
        description="এনবিআর এর সর্বশেষ নিয়ম ও স্লাব অনুযায়ী আপনার বার্ষিক আয়কর, বিনিয়োগ কর রেয়াত এবং ভ্যাট নিখুঁতভাবে হিসাব করুন।"
        url="https://totthobox.com/tools/tax-vat-calculator"
        applicationCategory="FinanceApplication"
        featureList={[
          "এনবিআর সর্বশেষ আয়কর স্লাব হিসাব",
          "কর রেয়াত ও বিনিয়োগ সুবিধা ক্যালকুলেশন",
          "সিটি কর্পোরেশন ভিত্তিক ন্যূনতম কর নিশ্চিতকরণ",
          "ভ্যাট এক্সক্লুসিভ ও ইনক্লুসিভ ক্যালকুলেটর",
        ]}
      />
      <div className="max-w-2xl mx-auto px-3 sm:px-4 py-6 sm:py-8 space-y-8">
        <div className="max-w-2xl mx-auto">
          <TaxVatClient />
        </div>
        <Disclaimer type="tax" />
        <p className="rounded-xl border border-zinc-200/80 dark:border-zinc-800/80 bg-zinc-400/10 p-4 text-xs sm:text-sm text-zinc-600 dark:text-zinc-400">
          এটি আনুমানিক হিসাব। চূড়ান্ত তথ্যের জন্য জাতীয় রাজস্ব বোর্ডের (NBR)
          অফিসিয়াল ওয়েবসাইট দেখুন।
        </p>
        <ToolGuide content={taxVatCalculatorContent} />
      </div>
    </>
  );
}
