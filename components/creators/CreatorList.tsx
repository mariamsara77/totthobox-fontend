"use client";

import { useEffect, useRef, useState } from "react";
import { FaUserPen } from "react-icons/fa6";
import { CreatorCard } from "@/components/creators/CreatorCard";
import { useCreators } from "@/hooks/useCreators";
import type { CreatorType } from "@/types/creator";

export interface CreatorListProps {
  type: CreatorType;
  id?: number;
  title?: string;
  variant?: "inline" | "grid";
}

function CreatorSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="space-y-3" aria-busy="true" aria-label="লোড হচ্ছে">
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="flex items-center gap-3 p-2 rounded-xl bg-zinc-400/10 animate-pulse"
        >
          <div className="w-12 h-12 rounded-xl bg-zinc-400/15 shrink-0" />
          <div className="flex-1 space-y-2">
            <div className="h-4 w-2/3 rounded bg-zinc-400/15" />
            <div className="h-3 w-1/2 rounded bg-zinc-400/15" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function CreatorList({
  type,
  id,
  title = "তথ্য প্রদানকারীগণ",
  variant = "inline",
}: CreatorListProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const isGrid = variant === "grid";
  const { creators, isLoading, error } = useCreators(type, id, {
    enabled: isGrid || open,
  });

  useEffect(() => {
    if (!open || isGrid) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open, isGrid]);

  if (error) {
    return null;
  }

  if (isGrid) {
    if (isLoading) {
      return (
        <section aria-label={title} className="space-y-3">
          <div className="h-5 w-40 rounded bg-zinc-400/15 animate-pulse" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="flex items-center gap-3 p-2 rounded-xl bg-zinc-400/10 animate-pulse"
              >
                <div className="w-12 h-12 rounded-xl bg-zinc-400/15 shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-2/3 rounded bg-zinc-400/15" />
                  <div className="h-3 w-1/2 rounded bg-zinc-400/15" />
                </div>
              </div>
            ))}
          </div>
        </section>
      );
    }

    if (!creators || creators.length === 0) {
      return null;
    }

    return (
      <section aria-label={title} className="space-y-3">
        <h3 className="font-medium text-sm sm:text-base">
          {title} ({creators.length})
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {creators.map((creator) => (
            <CreatorCard key={creator.id} creator={creator} />
          ))}
        </div>
      </section>
    );
  }

  if (!isLoading && creators !== undefined && creators.length === 0) {
    return null;
  }

  return (
    <div className="relative shrink-0" ref={containerRef}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="p-2 rounded-xl hover:bg-zinc-400/25 transition"
        aria-label={title}
        aria-expanded={open}
      >
        <FaUserPen className="w-5 h-5" />
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-72 max-w-[calc(100vw-2rem)] sm:w-80 max-h-96 overflow-y-auto rounded-2xl border border-zinc-400/25 backdrop-blur-xl p-4 z-50 space-y-3">
          <div>
            <h3 className="font-medium">
              {title} ({creators?.length ?? 0})
            </h3>
            <p className="text-xs mt-0.5 opacity-70">
              এই পেজের কন্টেন্ট তৈরি ও যাচাইকরণে যারা অবদান রেখেছেন
            </p>
          </div>

          {isLoading ? (
            <CreatorSkeleton />
          ) : (
            <div className="space-y-3">
              {creators?.map((creator) => (
                <CreatorCard key={creator.id} creator={creator} />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
