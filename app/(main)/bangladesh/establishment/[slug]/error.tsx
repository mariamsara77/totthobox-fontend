"use client";

import Link from "next/link";
import { AlertCircle, RefreshCw } from "lucide-react";

interface EstablishmentDetailErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function EstablishmentDetailError({
  reset,
}: EstablishmentDetailErrorProps) {
  return (
    <div className="mx-auto max-w-2xl px-4 py-16">
      <div className="flex flex-col items-center justify-center rounded-2xl border border-zinc-200/80 bg-zinc-400/5 px-6 py-12 text-center dark:border-zinc-800/80">
        <AlertCircle
          className="mb-3 size-10 text-amber-600 dark:text-amber-400"
          aria-hidden="true"
        />
        <h1 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">
          স্থাপনার তথ্য লোড করা যায়নি
        </h1>
        <p className="mt-2 max-w-md text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
          সাময়িক প্রযুক্তিগত সমস্যার কারণে এই মুহূর্তে তথ্য দেখানো যাচ্ছে না। দয়া করে
          আবার চেষ্টা করুন অথবা স্থাপনা তালিকায় ফিরে যান।
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-sm font-medium text-[var(--accent-foreground)] transition-opacity hover:opacity-90"
          >
            <RefreshCw className="size-4" aria-hidden="true" />
            <span>আবার চেষ্টা করুন</span>
          </button>
          <Link
            href="/bangladesh/establishment"
            className="inline-flex items-center rounded-xl border border-zinc-200 px-4 py-2 text-sm font-medium text-zinc-800 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            স্থাপনা তালিকায় যান
          </Link>
        </div>
      </div>
    </div>
  );
}
