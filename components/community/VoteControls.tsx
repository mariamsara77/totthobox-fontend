"use client";

import { useState } from "react";
import { ArrowBigDown, ArrowBigUp } from "lucide-react";
import toast from "react-hot-toast";
import { useAuthModal } from "@/context/AuthModalContext";
import { toggleCommunityVote } from "@/lib/community";

interface VoteControlsProps {
  targetType: "post" | "answer";
  targetId?: number | null;
  initialVotes: number;
  initialUserVote?: 1 | -1 | 0 | null;
  orientation?: "vertical" | "horizontal";
}

export default function VoteControls({
  targetType,
  targetId,
  initialVotes,
  initialUserVote = 0,
  orientation = "horizontal",
}: VoteControlsProps) {
  const { requireAuth } = useAuthModal();
  const [votes, setVotes] = useState<number>(initialVotes);
  const [userVote, setUserVote] = useState<1 | -1 | 0>(initialUserVote ?? 0);
  const [pending, setPending] = useState(false);

  const hasValidTarget =
    targetId !== undefined && targetId !== null && Number(targetId) > 0;

  const handleVote = async (value: 1 | -1) => {
    if (!hasValidTarget) {
      toast.error("ভোটের লক্ষ্য আইডি পাওয়া যায়নি।");
      return;
    }

    const allowed = requireAuth(
      () => handleVote(value),
      "ভোট দিতে অনুগ্রহ করে লগইন করুন।",
    );
    if (!allowed || pending) return;

    const prevVotes = votes;
    const prevUserVote = userVote;
    const nextUserVote: 1 | -1 | 0 = prevUserVote === value ? 0 : value;
    const delta = nextUserVote - prevUserVote;

    setVotes(prevVotes + delta);
    setUserVote(nextUserVote);
    setPending(true);

    try {
      const res = await toggleCommunityVote({
        target_type: targetType,
        target_id: targetId,
        value,
      });
      const nextCount = res.votes_count ?? res.data?.votes_count;
      const serverVote = res.user_vote ?? res.data?.user_vote;
      if (typeof nextCount === "number") setVotes(nextCount);
      if (serverVote === 1 || serverVote === -1 || serverVote === 0) {
        setUserVote(serverVote);
      }
    } catch (err) {
      setVotes(prevVotes);
      setUserVote(prevUserVote);
      toast.error(
        err instanceof Error ? err.message : "ভোট সংরক্ষণ করা যায়নি।",
      );
    } finally {
      setPending(false);
    }
  };

  const isVertical = orientation === "vertical";

  return (
    <div
      className={`inline-flex items-center rounded-xl border border-[var(--surface-border)] bg-zinc-400/10 ${
        isVertical ? "flex-col gap-0.5 p-1" : "flex-row gap-1 px-1.5 py-1"
      }`}
      role="group"
      aria-label="ভোট নিয়ন্ত্রণ"
    >
      <button
        type="button"
        disabled={pending || !hasValidTarget}
        onClick={() => handleVote(1)}
        aria-label="আপভোট"
        aria-pressed={userVote === 1}
        className={`flex size-8 items-center justify-center rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] disabled:opacity-60 ${
          userVote === 1
            ? "bg-[var(--accent-soft)] text-[var(--accent-ink)]"
            : "text-zinc-500 hover:bg-zinc-200/70 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
        }`}
      >
        <ArrowBigUp
          className={`size-5 ${userVote === 1 ? "fill-current" : ""}`}
          strokeWidth={1.75}
          aria-hidden="true"
        />
      </button>

      <span
        className="min-w-6 text-center text-sm font-semibold tabular-nums text-zinc-800 dark:text-zinc-200"
        aria-live="polite"
      >
        {votes}
      </span>

      <button
        type="button"
        disabled={pending || !hasValidTarget}
        onClick={() => handleVote(-1)}
        aria-label="ডাউনভোট"
        aria-pressed={userVote === -1}
        className={`flex size-8 items-center justify-center rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] disabled:opacity-60 ${
          userVote === -1
            ? "bg-[var(--status-danger-soft)] text-[var(--status-danger)]"
            : "text-zinc-500 hover:bg-zinc-200/70 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
        }`}
      >
        <ArrowBigDown
          className={`size-5 ${userVote === -1 ? "fill-current" : ""}`}
          strokeWidth={1.75}
          aria-hidden="true"
        />
      </button>
    </div>
  );
}
