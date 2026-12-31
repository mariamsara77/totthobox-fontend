import { Suspense } from "react";
import type { Metadata } from "next";
import PostComposerClient from "@/components/community/PostComposerClient";

export const metadata: Metadata = {
  title: "নতুন প্রশ্ন বা আর্টিকেল লিখুন",
  description: "তথ্যবক্স কমিউনিটি হাবে নতুন প্রশ্ন জিজ্ঞাসা করুন অথবা তথ্যবহুল আর্টিকেল প্রকাশ করুন।",
  alternates: {
    canonical: "https://totthobox.com/community/create",
    languages: {
      "bn-BD": "https://totthobox.com/community/create",
      bn: "https://totthobox.com/community/create",
      "x-default": "https://totthobox.com/community/create",
    },
  },
  robots: { index: false, follow: false },
};

export default function CommunityCreatePage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-3xl space-y-4 px-3 py-6 sm:px-4 sm:py-8">
          <div className="h-10 w-2/3 animate-pulse rounded-xl bg-zinc-400/15" />
          <div className="h-80 animate-pulse rounded-xl bg-zinc-400/10" />
        </div>
      }
    >
      <PostComposerClient />
    </Suspense>
  );
}
