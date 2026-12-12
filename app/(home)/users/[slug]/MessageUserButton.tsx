"use client";

import Link from "next/link";
import { useAuth } from "@/context/AuthContext";

export default function MessageUserButton({ slug }: { slug: string }) {
  const { user } = useAuth();
  if (!user) return null;

  return (
    <div className="flex gap-4">
      <Link
        href={`/messages/${slug}`}
        className="inline-flex items-center justify-center px-3 py-1.5 rounded-lg text-sm font-medium bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 hover:opacity-90 transition"
      >
        মেসেজ পাঠান
      </Link>
    </div>
  );
}
