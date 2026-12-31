import { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import PoliceContactClient, {
  type Category,
  type ContactsApiResponse,
} from "./PoliceContactClient";
import PoliceGuideSection, { POLICE_FAQS } from "./PoliceGuideSection";
import Disclaimer from "@/components/Disclaimer";
import BreadcrumbStructuredData from "@/components/seo/BreadcrumbStructuredData";
import FAQStructuredData from "@/components/seo/FAQStructuredData";
import { fetchApi } from "@/lib/api/fetcher";
import { CACHE_TTL, CACHE_TAGS } from "@/lib/cache-config";

export const revalidate = 86400;

type Props = {
  searchParams: Promise<{ search?: string }>;
};

async function getPoliceCategory(): Promise<Category | null> {
  const json = await fetchApi<{ data?: Category }>(
    "/api/contacts/categories/police",
    {
      revalidate: CACHE_TTL.STATIC_CONTENT,
      tags: [CACHE_TAGS.CONTACTS, "contacts:police"],
    },
  );
  return json?.data ?? null;
}

async function getInitialContacts(
  categoryId: number,
): Promise<ContactsApiResponse | null> {
  try {
    return await fetchApi<ContactsApiResponse>(
      `/api/contacts?category_id=${categoryId}&page=1&per_page=15`,
      {
        revalidate: CACHE_TTL.STATIC_CONTENT,
        tags: [CACHE_TAGS.CONTACTS],
      },
    );
  } catch {
    return null;
  }
}

export async function generateMetadata({
  searchParams,
}: Props): Promise<Metadata> {
  const { search } = await searchParams;
  const category = await getPoliceCategory();

  if (!category) {
    return {
      title: "ক্যাটাগরি পাওয়া যায়নি",
      robots: { index: false, follow: false },
    };
  }

  const catName = category.name;
  const searchTerm = (search || "").trim();

  const title = searchTerm
    ? `"${searchTerm}" — ${catName} নম্বর`
    : `জরুরী ${catName} ফোন নম্বর সারা বাংলাদেশ`;

  const description = searchTerm
    ? `"${searchTerm}" সম্পর্কিত ${catName} যোগাযোগ নম্বর, ডিউটি অফিসার ও থানার ঠিকানা।`
    : `সারা বাংলাদেশের ১,২৪১+ থানা, ডিউটি অফিসার, ট্রাফিক, হাইওয়ে, ডিবি ও রেলওয়ে ${catName} যোগাযোগ নম্বর ও ঠিকানা। বিভাগ, জেলা ও থানা দিয়ে খুঁজুন।`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
      locale: "bn_BD",
      siteName: "Totthobox",
      url: "https://totthobox.com/contact/police",
      images: [
        {
          url: "https://totthobox.com/og-image.png",
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["https://totthobox.com/og-image.png"],
    },
    alternates: {
    canonical: "https://totthobox.com/contact/police",
    languages: {
      "bn-BD": "https://totthobox.com/contact/police",
      bn: "https://totthobox.com/contact/police",
      "x-default": "https://totthobox.com/contact/police",
    },
  },
    ...(searchTerm ? { robots: { index: false, follow: true } } : {}),
  };
}

export default async function PoliceContactPage({ searchParams }: Props) {
  const { search } = await searchParams;
  const initialSearch = (search || "").trim();
  const category = await getPoliceCategory();

  if (!category) {
    notFound();
  }

  const initialContactsData = await getInitialContacts(category.id);

  const breadcrumbs = [
    { name: "হোম", item: "https://totthobox.com" },
    { name: "পুলিশ যোগাযোগ নম্বর", item: "https://totthobox.com/contact/police" },
  ];

  return (
    <div className="space-y-8 pb-16">
      <BreadcrumbStructuredData items={breadcrumbs} />
      <FAQStructuredData items={POLICE_FAQS} />

      <nav
        aria-label="Breadcrumb"
        className="max-w-3xl mx-auto px-3 sm:px-4 pt-4 text-xs text-zinc-600 dark:text-zinc-400"
      >
        <ol className="flex items-center gap-1.5 flex-wrap">
          <li>
            <Link href="/" className="hover:underline">
              হোম
            </Link>
          </li>
          <li aria-hidden="true">
            <ChevronRight className="w-3.5 h-3.5" />
          </li>
          <li aria-current="page" className="font-medium text-zinc-900 dark:text-zinc-100">
            পুলিশ যোগাযোগ নম্বর
          </li>
        </ol>
      </nav>

      <PoliceContactClient
        category={category}
        initialContactsData={initialContactsData}
        initialSearch={initialSearch}
      />

      <PoliceGuideSection />

      <div className="max-w-3xl mx-auto px-3 sm:px-4">
        <Disclaimer type="emergency" />
      </div>
    </div>
  );
}
