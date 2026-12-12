import type { Metadata } from "next";
import { CheckCircle2 } from "lucide-react";
import UserAnalytics from "@/components/UserAnalytics";
import HeroSearch from "@/components/home/HeroSearch";
import CategorySection from "@/components/home/CategorySection";
import CommunitySpotlight from "@/components/home/CommunitySpotlight";
import EmergencyContacts from "@/components/home/EmergencyContacts";
import { getNavCategory, type NavItem } from "@/config/navigation";
import AdSlot from "@/components/AdSlot";
import SiteStructuredData from "@/components/seo/SiteStructuredData";

export const revalidate = 1800;

export const metadata: Metadata = {
  title: {
    absolute: "তথ্যবক্স — দরকারি টুল, তথ্য ও সেবা এক জায়গায়",
  },
  description:
    "বাংলা ভাষায় দরকারি অনলাইন টুল, জমির মাপ ও মুদ্রা কনভার্টার, বাংলা ক্যালেন্ডার, জরুরি ফোন নম্বর এবং তথ্যভান্ডার এক জায়গায়।",
  alternates: { canonical: "https://totthobox.com" },
  openGraph: {
    title: "তথ্যবক্স — দরকারি টুল, তথ্য ও সেবা এক জায়গায়",
    description:
      "টুলস, কনভার্টার, বাংলা ক্যালেন্ডার, জরুরি নম্বর এবং তথ্যবহুল ব্লগ ও তথ্যভান্ডার।",
    url: "https://totthobox.com",
    siteName: "Totthobox",
    type: "website",
    locale: "bn_BD",
    images: [
      {
        url: "https://totthobox.com/og-image.png",
        width: 1200,
        height: 630,
        alt: "তথ্যবক্স — দরকারি ডিজিটাল সেবা",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "তথ্যবক্স — দরকারি টুল, তথ্য ও সেবা এক জায়গায়",
    description:
      "টুলস, কনভার্টার, বাংলা ক্যালেন্ডার, জরুরি নম্বর এবং ব্লগ ও তথ্যভান্ডার।",
    images: [{ url: "https://totthobox.com/og-image.png", alt: "তথ্যবক্স" }],
  },
};

const tools = getNavCategory("tools");
const converters = getNavCategory("converter");
const calendar = getNavCategory("bangla");

// Four top-level entry points for তথ্যভান্ডার on the homepage;
// each opens its dedicated sidebar menu with all sub-categories.
const TOTTHO_ITEMS: NavItem[] = [
  {
    id: "tottho-bangladesh",
    label: "বাংলাদেশ",
    description: "ইতিহাস, পর্যটন, জাতীয় স্থাপনা, জেলা পরিচিতি ও ব্যক্তিত্ব",
    href: "/bangladesh/history",
    icon: "Landmark",
    category: "bangladesh",
    enabled: true,
    indexable: true,
    adsEnabled: true,
  },
  {
    id: "tottho-international",
    label: "আন্তর্জাতিক",
    description: "বিশ্বের সকল দেশ, বিশ্ব ঘড়ি, কলিং কোড ও মার্কেট রেট",
    href: "/international/all-country",
    icon: "Globe",
    category: "international",
    enabled: true,
    indexable: true,
    adsEnabled: true,
  },
  {
    id: "tottho-islam",
    label: "ইসলামিক",
    description: "মৌলিক জ্ঞান, নামাজের নিয়মাবলি ও প্রাত্যহিক দোয়া",
    href: "/islam/basic",
    icon: "HeartHandshake",
    category: "islam",
    enabled: true,
    indexable: true,
    adsEnabled: true,
  },
  {
    id: "tottho-signs",
    label: "সংকেত ও প্রতীক",
    description: "ট্রাফিক রোড সাইন, জীবনরক্ষা ও অগ্নিনির্বাপণ সংকেত",
    href: "/signs/all",
    icon: "AlertOctagon",
    category: "signs",
    enabled: true,
    indexable: true,
    adsEnabled: true,
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen pb-20 md:pb-12">
      <SiteStructuredData />
      <header className="pwa-safe-top md:pt-0">
        <div className="mx-auto max-w-2xl space-y-5 px-3 py-8 text-center sm:space-y-6 sm:px-4 sm:py-12">
          <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
            তথ্যবক্স · বাংলা ডিজিটাল সেবা ও তথ্যভান্ডার
          </p>
          <h1 className="text-balance text-3xl font-semibold leading-[1.35] tracking-tight text-zinc-900 sm:text-4xl dark:text-zinc-50">
            দরকারি তথ্য ও ডিজিটাল সেবা{" "}
            <span className="text-[var(--accent-ink)]">এক জায়গায়</span>
          </h1>
          <p className="mx-auto max-w-2xl text-base leading-8 text-zinc-600 dark:text-zinc-400">
            যা দরকার, খুঁজুন বা নিচের সেবা থেকে বেছে নিন।
          </p>
          <HeroSearch />
          <ul className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm text-zinc-700 dark:text-zinc-300">
            {[
              "সহজে খুঁজে পাওয়া যায়",
              "সম্পূর্ণ বিনামূল্যে",
              "লগইন ছাড়াই ব্যবহার",
            ].map((item) => (
              <li key={item} className="flex items-center gap-2">
                <span className="flex size-7 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent-ink)]">
                  <CheckCircle2
                    className="size-4"
                    strokeWidth={2.25}
                    aria-hidden="true"
                  />
                </span>
                {item}
              </li>
            ))}
          </ul>
          <div className="flex justify-center">
            <UserAnalytics />
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-6xl space-y-10 overflow-x-hidden px-3 py-6 sm:px-4 sm:py-8">
        {tools && (
          <CategorySection
            id="tools"
            title="টুলস"
            subtitle="দৈনন্দিন কাজের সহজ ও দরকারি অনলাইন টুল"
            iconName={tools.icon}
            items={tools.items}
          />
        )}

        {converters && (
          <CategorySection
            id="converter"
            title="কনভার্টার"
            subtitle="একক, ফাইল ও তথ্য দ্রুত রূপান্তর করুন"
            iconName={converters.icon}
            items={converters.items}
          />
        )}

        {calendar && (
          <CategorySection
            id="calendar"
            title="বাংলা ক্যালেন্ডার ও ছুটি"
            subtitle="বাংলা তারিখ ও সরকারি ছুটির তালিকা"
            iconName={calendar.icon}
            items={calendar.items}
          />
        )}

        <CommunitySpotlight />

        <EmergencyContacts />

        <div
          className="mx-auto max-w-2xl"
          aria-label="বিজ্ঞাপনের জন্য সংরক্ষিত জায়গা"
        >
          <AdSlot
            slotId={process.env.NEXT_PUBLIC_ADSENSE_HOME_SLOT}
            pageType="article"
            contentWords={650}
            placement="between-sections"
            minHeight={280}
            className="my-6"
          />
        </div>

        <CategorySection
          id="infobank"
          title="তথ্যভান্ডার"
          subtitle="বাংলাদেশ, আন্তর্জাতিক, ইসলামিক এবং সংকেত ও প্রতীক বিষয়ক সমৃদ্ধ তথ্য"
          iconName="BookOpen"
          items={TOTTHO_ITEMS}
        />
      </div>
    </div>
  );
}
