"use client";

import Image from "next/image";
import Link from "next/link";
import { TbRosetteDiscountCheckFilled } from "react-icons/tb";
import type { Creator } from "@/types/creator";

interface CreatorCardProps {
  creator: Creator;
}

export function CreatorCard({ creator }: CreatorCardProps) {
  const initial = creator.name?.trim().charAt(0).toUpperCase() || "?";

  return (
    <Link href={`/users/${creator.slug}`} className="block">
      <div className="flex items-start gap-3 p-2 rounded-xl bg-zinc-400/10 hover:bg-zinc-400/25 border border-zinc-400/25 transition">
        <div className="relative shrink-0">
          {creator.avatar_url ? (
            <Image
              src={creator.avatar_url}
              alt={creator.name}
              width={48}
              height={48}
              sizes="48px"
              className="w-12 h-12 rounded-xl object-cover"
            />
          ) : (
            <div className="w-12 h-12 rounded-xl bg-zinc-400/15 flex items-center justify-center text-sm font-medium">
              {initial}
            </div>
          )}
          <span
            aria-label={creator.is_online ? "অনলাইন" : "অফলাইন"}
            className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-white dark:border-zinc-900 ${
              creator.is_online ? "bg-green-500" : "bg-zinc-400"
            }`}
          />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1">
            <strong className="truncate text-sm">{creator.name}</strong>
            {creator.is_verified && (
              <TbRosetteDiscountCheckFilled
                aria-label="ভেরিফায়েড"
                className="w-4 h-4 text-blue-600 shrink-0"
              />
            )}
          </div>
          <p className="text-xs opacity-70 truncate">
            {creator.profession || "কন্টেন্ট কন্ট্রিবিউটর"}
          </p>
          {creator.last_active_at && (
            <p className="text-xs opacity-60 mt-0.5 truncate">
              সর্বশেষ: {creator.last_active_at}
            </p>
          )}
        </div>
      </div>
    </Link>
  );
}
