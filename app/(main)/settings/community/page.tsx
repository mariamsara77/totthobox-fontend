import type { Metadata } from "next";
import MyPostsDashboardClient from "@/components/community/MyPostsDashboardClient";

export const metadata: Metadata = {
  title: "আমার পোস্টসমূহ | Totthobox",
  description: "আপনার প্রকাশিত ও খসড়া কমিউনিটি পোস্ট, পরিসংখ্যান ও সম্পাদনা ড্যাশবোর্ড।",
  robots: { index: false, follow: false },
};

export default function MyCommunityPostsPage() {
  return <MyPostsDashboardClient />;
}
