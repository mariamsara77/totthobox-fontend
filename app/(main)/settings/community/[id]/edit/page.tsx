import type { Metadata } from "next";
import MyPostEditClient from "@/components/community/MyPostEditClient";

export const metadata: Metadata = {
  title: "পোস্ট সম্পাদনা | Totthobox",
  description: "আপনার কমিউনিটি পোস্ট সম্পাদনা বা মুছে ফেলুন।",
  robots: { index: false, follow: false },
};

interface EditPageProps {
  params: Promise<{ id: string }>;
}

export default async function MyCommunityPostEditPage({ params }: EditPageProps) {
  const { id } = await params;
  return <MyPostEditClient postId={id} />;
}
