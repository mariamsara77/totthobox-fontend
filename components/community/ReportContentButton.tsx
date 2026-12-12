"use client";

import { useState } from "react";
import Link from "next/link";
import { Flag, X } from "lucide-react";

interface ReportContentButtonProps {
  targetType: "post" | "answer";
  targetId: number;
  targetTitle?: string;
  targetUrl?: string;
  compact?: boolean;
}

const REPORT_REASONS = [
  "স্প্যাম বা বিজ্ঞাপন",
  "অশ্লীল, বিদ্বেষমূলক বা আপত্তিকর ভাষা",
  "ভুল বা বিভ্রান্তিকর তথ্য",
  "কপিরাইট বা মেধাস্বত্ব লঙ্ঘন",
];

/**
 * Visible content report button for community posts and answers.
 * TODO (OWNER MUST SUPPLY): Implement backend endpoint `POST /api/community/report`
 * to store moderation reports server-side instead of falling back to mailto/contact.
 */
export default function ReportContentButton({
  targetType,
  targetId,
  targetTitle,
  targetUrl,
  compact = false,
}: ReportContentButtonProps) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState(REPORT_REASONS[0]);
  const [submitted, setSubmitted] = useState(false);

  const handleReport = () => {
    const pageUrl =
      targetUrl || (typeof window !== "undefined" ? window.location.href : "");
    const subject = encodeURIComponent(
      `[Totthobox Report] ${targetType === "post" ? "Post" : "Answer"} #${targetId}: ${reason}`,
    );
    const body = encodeURIComponent(
      `ধরন: ${targetType}\nআইডি: ${targetId}\nশিরোনাম: ${targetTitle || "N/A"}\nলিঙ্ক: ${pageUrl}\nকারণ: ${reason}\n`,
    );

    if (typeof window !== "undefined") {
      window.location.href = `mailto:admin@totthobox.com?subject=${subject}&body=${body}`;
    }
    setSubmitted(true);
  };

  return (
    <div className="relative inline-flex items-center">
      <button
        type="button"
        onClick={() => {
          setOpen((v) => !v);
          setSubmitted(false);
        }}
        aria-label="রিপোর্ট করুন"
        className={
          compact
            ? "inline-flex items-center gap-1 font-medium text-zinc-500 hover:text-rose-600 dark:text-zinc-400 dark:hover:text-rose-400"
            : "inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-zinc-200 px-3 text-xs font-medium text-zinc-700 hover:border-rose-300 hover:text-rose-600 dark:border-zinc-700 dark:text-zinc-300 dark:hover:border-rose-700 dark:hover:text-rose-400"
        }
      >
        <Flag className={compact ? "size-3.5" : "size-4"} aria-hidden="true" />
        রিপোর্ট
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="বিষয়বস্তু রিপোর্ট করুন"
          className="absolute right-0 top-full z-30 mt-2 w-72 rounded-2xl border border-zinc-200 bg-white p-3.5 shadow-xl dark:border-zinc-700 dark:bg-zinc-900"
        >
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
              রিপোর্টের কারণ নির্বাচন করুন
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="বন্ধ করুন"
              className="rounded p-0.5 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
            >
              <X className="size-3.5" />
            </button>
          </div>

          <select
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="mb-3 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-xs text-zinc-800 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
          >
            {REPORT_REASONS.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>

          <div className="flex items-center justify-between gap-2">
            <Link
              href="/contact-us"
              className="text-xs text-zinc-500 underline hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
            >
              যোগাযোগ ফর্ম
            </Link>
            <button
              type="button"
              onClick={handleReport}
              className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
            >
              {submitted ? "ইমেইল প্রস্তুত" : "রিপোর্ট পাঠান"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
