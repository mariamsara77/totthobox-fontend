"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDebounce } from "use-debounce";
import toast from "react-hot-toast";
import {
  AlertCircle,
  AlertTriangle,
  ArrowBigUp,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Edit3,
  Eye,
  FileSearch,
  FileText,
  HelpCircle,
  MessageSquare,
  PenSquare,
  RefreshCw,
  Search,
  ShieldAlert,
  ShieldCheck,
  ThumbsUp,
  XCircle,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import AiRiskReportModal from "@/components/ai-check/AiRiskReportModal";
import {
  ApiError,
  getItemRisk,
  getMyRisk,
  rescanItem,
  riskStyle,
  type CreatorItem,
  type CreatorSummary,
  type Risk,
} from "@/lib/ai-check";
import {
  fetchMyCommunityPosts,
  fetchMyCommunityStats,
  stripPostFormatting,
} from "@/lib/community";
import type {
  CommunityMyPostsSort,
  CommunityMyPostsStats,
  CommunityPaginationMeta,
  CommunityPost,
  CommunityPostStatus,
  CommunityTypeFilter,
} from "@/types/community";

type StatusTab = "all" | CommunityPostStatus;

const STATUS_TABS: Array<{ key: StatusTab; label: string }> = [
  { key: "all", label: "সবগুলো" },
  { key: "published", label: "প্রকাশিত" },
  { key: "pending", label: "অপেক্ষমাণ" },
  { key: "draft", label: "খসড়া" },
  { key: "rejected", label: "প্রত্যাখ্যাত" },
];

const PER_PAGE = 10;
const COMMUNITY_AI_RISK_TYPE = "community-post";
const COMMUNITY_AI_RISK_TYPES = new Set([
  "community-post",
  "community",
  "question",
  "article",
]);

function computeCommunitySummary(items: CreatorItem[]): CreatorSummary {
  const total = items.length;
  let high = 0;
  let medium = 0;
  let low = 0;
  let pending = 0;
  let scoreSum = 0;
  let scoredCount = 0;

  for (const item of items) {
    if (item.risk === "high") high += 1;
    else if (item.risk === "medium") medium += 1;
    else if (item.risk === "low") low += 1;
    if (item.is_pending) pending += 1;
    if (typeof item.score === "number") {
      scoreSum += item.score;
      scoredCount += 1;
    }
  }

  return {
    total,
    high,
    medium,
    low,
    pending,
    avg: scoredCount > 0 ? Math.round(scoreSum / scoredCount) : 0,
  };
}

const AI_RISK_FILTER_TABS: Array<{ key: Risk | ""; label: string }> = [
  { key: "", label: "সব" },
  { key: "high", label: "উচ্চ ঝুঁকি" },
  { key: "medium", label: "মাঝারি ঝুঁকি" },
  { key: "low", label: "কম ঝুঁকি" },
];

function formatDateBn(dateStr?: string | null): string {
  if (!dateStr) return "";
  try {
    return new Intl.DateTimeFormat("bn-BD", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(new Date(dateStr));
  } catch {
    return dateStr;
  }
}

function getStatusBadge(status: CommunityPostStatus) {
  switch (status) {
    case "published":
      return {
        label: "প্রকাশিত",
        classes:
          "bg-emerald-500/15 text-emerald-700 border-emerald-500/30 dark:text-emerald-300",
      };
    case "pending":
      return {
        label: "অপেক্ষমাণ",
        classes:
          "bg-amber-500/15 text-amber-700 border-amber-500/30 dark:text-amber-300",
      };
    case "rejected":
      return {
        label: "প্রত্যাখ্যাত",
        classes:
          "bg-red-500/15 text-red-700 border-red-500/30 dark:text-red-300",
      };
    case "draft":
    default:
      return {
        label: "খসড়া",
        classes:
          "bg-zinc-500/15 text-zinc-700 border-zinc-500/30 dark:text-zinc-300",
      };
  }
}

export default function MyPostsDashboardClient() {
  const router = useRouter();
  const { isLoggedIn, isLoading: authLoading } = useAuth();

  const [stats, setStats] = useState<CommunityMyPostsStats | null>(null);
  const [statsLoading, setStatsLoading] = useState(true);

  const [statusTab, setStatusTab] = useState<StatusTab>("all");
  const [typeFilter, setTypeFilter] = useState<CommunityTypeFilter>("all");
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch] = useDebounce(searchInput, 350);
  const [sort, setSort] = useState<CommunityMyPostsSort>("latest");
  const [page, setPage] = useState(1);

  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [meta, setMeta] = useState<CommunityPaginationMeta>({
    current_page: 1,
    last_page: 1,
    per_page: PER_PAGE,
    total: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const authTokenRef = useRef<string | null>(null);
  const [aiSummary, setAiSummary] = useState<CreatorSummary | null>(null);
  const [aiRiskItems, setAiRiskItems] = useState<CreatorItem[]>([]);
  const [aiRiskFilter, setAiRiskFilter] = useState<Risk | "">("");
  const [aiRiskLoading, setAiRiskLoading] = useState(false);

  const [rescanFeedback, setRescanFeedback] = useState<
    Record<string, { loading: boolean; message?: string; isError?: boolean }>
  >({});

  const [reportTarget, setReportTarget] = useState<{
    type: string;
    id: number | string;
    title: string;
  } | null>(null);
  const [reportDetail, setReportDetail] = useState<CreatorItem | null>(null);
  const [reportLoading, setReportLoading] = useState(false);
  const [reportError, setReportError] = useState<string | null>(null);

  const getToken = useCallback(async (): Promise<string | null> => {
    if (authTokenRef.current) return authTokenRef.current;
    try {
      const res = await fetch("/api/auth/token", { cache: "no-store" });
      if (!res.ok) return null;
      const data = (await res.json()) as { token?: string | null };
      const token = data?.token?.trim() || null;
      authTokenRef.current = token;
      return token;
    } catch {
      return null;
    }
  }, []);

  useEffect(() => {
    if (!authLoading && !isLoggedIn) {
      router.replace("/login?redirect=/settings/community");
    }
  }, [authLoading, isLoggedIn, router]);

  const loadStats = useCallback(async () => {
    if (!isLoggedIn) return;
    setStatsLoading(true);
    try {
      const data = await fetchMyCommunityStats();
      setStats(data);
    } catch {
      // Non-blocking: stats cards degrade gracefully
    } finally {
      setStatsLoading(false);
    }
  }, [isLoggedIn]);

  const loadPosts = useCallback(async () => {
    if (!isLoggedIn) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetchMyCommunityPosts({
        status: statusTab,
        type: typeFilter,
        search: debouncedSearch,
        sort,
        page,
        per_page: PER_PAGE,
      });
      setPosts(res.posts);
      setMeta(res.meta);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "আপনার পোস্টগুলো লোড করা যায়নি।",
      );
    } finally {
      setLoading(false);
    }
  }, [isLoggedIn, statusTab, typeFilter, debouncedSearch, sort, page]);

  const loadAiRisk = useCallback(
    async (risk: Risk | "" = aiRiskFilter) => {
      if (!isLoggedIn) return;
      setAiRiskLoading(true);
      try {
        const token = await getToken();
        if (!token) return;
        const res = await getMyRisk(token, {
          perPage: 100,
          risk,
          type: COMMUNITY_AI_RISK_TYPE,
        });
        const rawItems = Array.isArray(res.data) ? res.data : [];
        const communityItems = rawItems.filter((item) =>
          COMMUNITY_AI_RISK_TYPES.has(item.type),
        );
        const hadNonCommunityItems = communityItems.length !== rawItems.length;
        setAiRiskItems(communityItems);
        setAiSummary(
          hadNonCommunityItems
            ? computeCommunitySummary(communityItems)
            : (res.summary ?? computeCommunitySummary(communityItems)),
        );
      } catch {
        // Non-blocking: AI risk bar degrades gracefully if unavailable
      } finally {
        setAiRiskLoading(false);
      }
    },
    [isLoggedIn, getToken, aiRiskFilter],
  );

  useEffect(() => {
    if (!authLoading && isLoggedIn) {
      void loadStats();
    }
  }, [authLoading, isLoggedIn, loadStats]);

  useEffect(() => {
    if (!authLoading && isLoggedIn) {
      void loadPosts();
    }
  }, [authLoading, isLoggedIn, loadPosts]);

  useEffect(() => {
    if (!authLoading && isLoggedIn) {
      void loadAiRisk(aiRiskFilter);
    }
  }, [authLoading, isLoggedIn, aiRiskFilter, loadAiRisk]);

  const aiRiskLookup = useMemo(() => {
    const byTypeAndId = new Map<string, CreatorItem>();
    for (const item of aiRiskItems) {
      byTypeAndId.set(`${item.type}:${String(item.id)}`, item);
    }
    return byTypeAndId;
  }, [aiRiskItems]);

  const findAiRiskForPost = useCallback(
    (post: CommunityPost): CreatorItem | undefined => {
      const idStr = String(post.id);
      return (
        aiRiskLookup.get(`${post.type}:${idStr}`) ??
        aiRiskLookup.get(`${COMMUNITY_AI_RISK_TYPE}:${idStr}`) ??
        aiRiskLookup.get(`community:${idStr}`)
      );
    },
    [aiRiskLookup],
  );

  const visiblePosts = useMemo(() => {
    if (!aiRiskFilter) return posts;
    return posts.filter((post) => Boolean(findAiRiskForPost(post)));
  }, [posts, aiRiskFilter, findAiRiskForPost]);

  const openReportModal = useCallback(
    async (post: CommunityPost, matchedItem?: CreatorItem) => {
      const targetType = matchedItem?.type || COMMUNITY_AI_RISK_TYPE;
      setReportTarget({ type: targetType, id: post.id, title: post.title });
      setReportDetail(matchedItem ?? null);
      setReportError(null);
      setReportLoading(true);
      try {
        const token = await getToken();
        if (!token) {
          throw new Error("রিপোর্ট দেখতে অনুগ্রহ করে পুনরায় লগইন করুন।");
        }
        const detail = await getItemRisk(token, targetType, post.id);
        setReportDetail(detail);
      } catch (err) {
        setReportError(
          err instanceof Error ? err.message : "AI রিপোর্ট লোড করা যায়নি।",
        );
      } finally {
        setReportLoading(false);
      }
    },
    [getToken],
  );

  const handleRescan = useCallback(
    async (type: string, id: number | string) => {
      const key = `${type}:${String(id)}`;
      setRescanFeedback((prev) => ({
        ...prev,
        [key]: { loading: true },
      }));
      try {
        const token = await getToken();
        if (!token) {
          throw new Error("স্ক্যান শুরু করতে অনুগ্রহ করে লগইন করুন।");
        }
        const message =
          (await rescanItem(token, type, id)) ||
          "পুনরায় স্ক্যান শুরু হয়েছে, কিছুক্ষণ পর রিফ্রেশ করুন।";
        toast.success(message);
        setRescanFeedback((prev) => ({
          ...prev,
          [key]: { loading: false, message, isError: false },
        }));
      } catch (err) {
        const message =
          err instanceof ApiError && err.status === 429
            ? "কিছুক্ষণ পর আবার চেষ্টা করুন।"
            : err instanceof Error
              ? err.message
              : "স্ক্যান শুরু করা যায়নি।";
        toast.error(message);
        setRescanFeedback((prev) => ({
          ...prev,
          [key]: { loading: false, message, isError: true },
        }));
      }
    },
    [getToken],
  );

  if (authLoading || !isLoggedIn) {
    return (
      <div className="mx-auto max-w-5xl space-y-6 px-3 py-6 sm:px-4 sm:py-8">
        <div className="h-8 w-56 animate-pulse rounded-lg bg-zinc-400/15" />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-24 animate-pulse rounded-2xl bg-zinc-400/10"
            />
          ))}
        </div>
        <div className="h-64 animate-pulse rounded-2xl bg-zinc-400/10" />
      </div>
    );
  }

  const statItems = [
    {
      label: "মোট পোস্ট",
      value: stats?.total_posts ?? 0,
      icon: FileText,
      tone: "text-[var(--accent-ink)] bg-[var(--accent-soft)]",
    },
    {
      label: "প্রকাশিত",
      value: stats?.published ?? 0,
      icon: CheckCircle2,
      tone: "text-emerald-600 bg-emerald-500/15 dark:text-emerald-400",
    },
    {
      label: "অপেক্ষমাণ",
      value: stats?.pending ?? 0,
      icon: Clock,
      tone: "text-amber-600 bg-amber-500/15 dark:text-amber-400",
    },
    {
      label: "খসড়া",
      value: stats?.draft ?? 0,
      icon: PenSquare,
      tone: "text-zinc-600 bg-zinc-500/15 dark:text-zinc-300",
    },
    {
      label: "প্রত্যাখ্যাত",
      value: stats?.rejected ?? 0,
      icon: XCircle,
      tone: "text-red-600 bg-red-500/15 dark:text-red-400",
    },
    {
      label: "মোট দেখা",
      value: stats?.total_views ?? 0,
      icon: Eye,
      tone: "text-sky-600 bg-sky-500/15 dark:text-sky-400",
    },
    {
      label: "মোট ভোট",
      value: stats?.total_votes ?? 0,
      icon: ThumbsUp,
      tone: "text-violet-600 bg-violet-500/15 dark:text-violet-400",
    },
    {
      label: "মোট উত্তর/মন্তব্য",
      value: stats?.total_answers ?? 0,
      icon: MessageSquare,
      tone: "text-teal-600 bg-teal-500/15 dark:text-teal-400",
    },
  ];

  const getTabCount = (tab: StatusTab): number | null => {
    if (!stats) return null;
    if (tab === "all") return stats.total_posts;
    return stats[tab];
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6 overflow-x-hidden px-3 py-6 sm:px-4 sm:py-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-xl font-bold text-zinc-900 sm:text-2xl dark:text-zinc-50">
            আমার পোস্টসমূহ
          </h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            আপনার কমিউনিটি প্রশ্ন ও আর্টিকেল পরিচালনা করুন এবং পরিসংখ্যান দেখুন।
          </p>
        </div>

        <Link
          href="/community/create"
          className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-4 py-2.5 text-sm font-semibold text-[var(--accent-foreground)] transition-colors hover:bg-[var(--accent-hover)]"
        >
          <PenSquare className="size-4" aria-hidden="true" />
          নতুন পোস্ট লিখুন
        </Link>
      </div>

      {/* Stats Cards */}
      <section aria-label="পোস্ট পরিসংখ্যান">
        {statsLoading ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div
                key={idx}
                className="h-20 animate-pulse rounded-2xl border border-[var(--surface-border)] bg-zinc-400/10"
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {statItems.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className="flex items-center gap-3 rounded-2xl border border-[var(--surface-border)] bg-[var(--surface-card)] p-3.5 sm:p-4"
                >
                  <div
                    className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${item.tone}`}
                  >
                    <Icon className="size-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-medium text-zinc-500 dark:text-zinc-400">
                      {item.label}
                    </p>
                    <p className="text-lg font-bold text-zinc-900 tabular-nums sm:text-xl dark:text-zinc-50">
                      {item.value.toLocaleString("bn-BD")}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Creator AI Risk Summary Bar */}
      {(aiSummary || aiRiskLoading) && (
        <section
          aria-label="AI ঝুঁকি সারসংক্ষেপ"
          className="space-y-3 rounded-2xl border border-[var(--surface-border)] bg-[var(--surface-card)] p-3.5 sm:p-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ShieldAlert
                className="size-4 text-[var(--accent-ink)]"
                aria-hidden="true"
              />
              <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                কনটেন্ট AI-ঝুঁকি সারসংক্ষেপ
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {AI_RISK_FILTER_TABS.map((tab) => {
                const active = aiRiskFilter === tab.key;
                return (
                  <button
                    key={tab.key || "all"}
                    type="button"
                    onClick={() => setAiRiskFilter(tab.key)}
                    className={`min-h-8 rounded-full px-2.5 py-1 text-xs font-medium transition-colors ${
                      active
                        ? "bg-[var(--accent-primary)] text-[var(--accent-foreground)]"
                        : "bg-zinc-400/10 text-zinc-700 hover:bg-zinc-400/20 dark:text-zinc-300"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => void loadAiRisk(aiRiskFilter)}
                disabled={aiRiskLoading}
                aria-label="AI ঝুঁকি তথ্য রিফ্রেশ করুন"
                className="inline-flex min-h-8 items-center gap-1 rounded-full border border-[var(--surface-border)] px-2.5 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-400/10 disabled:opacity-50 dark:text-zinc-300"
              >
                <RefreshCw
                  className={`size-3.5 ${aiRiskLoading ? "animate-spin" : ""}`}
                  aria-hidden="true"
                />
                রিফ্রেশ
              </button>
            </div>
          </div>

          {aiSummary && (
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
              {[
                {
                  label: "মোট স্ক্যান",
                  value: aiSummary.total.toLocaleString("bn-BD"),
                },
                {
                  label: "উচ্চ ঝুঁকি",
                  value: aiSummary.high.toLocaleString("bn-BD"),
                  cls: "text-red-600 dark:text-red-400",
                },
                {
                  label: "মাঝারি ঝুঁকি",
                  value: aiSummary.medium.toLocaleString("bn-BD"),
                  cls: "text-amber-600 dark:text-amber-400",
                },
                {
                  label: "কম ঝুঁকি",
                  value: aiSummary.low.toLocaleString("bn-BD"),
                  cls: "text-emerald-600 dark:text-emerald-400",
                },
                {
                  label: "রিভিউ বাকি",
                  value: aiSummary.pending.toLocaleString("bn-BD"),
                  cls: "text-amber-600 dark:text-amber-400",
                },
                { label: "গড় AI %", value: `${Math.round(aiSummary.avg)}%` },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-xl border border-[var(--surface-border)] bg-zinc-400/5 px-3 py-2"
                >
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    {stat.label}
                  </p>
                  <p
                    className={`text-sm font-bold tabular-nums sm:text-base ${stat.cls ?? "text-zinc-900 dark:text-zinc-100"}`}
                  >
                    {stat.value}
                  </p>
                </div>
              ))}
            </div>
          )}

          {aiSummary && aiSummary.pending > 0 && (
            <div className="flex items-start gap-2 rounded-xl border border-amber-500/30 bg-[var(--status-warn-soft)] px-3 py-2 text-xs text-[var(--status-warn)] sm:text-sm">
              <AlertTriangle
                className="mt-0.5 size-4 shrink-0"
                aria-hidden="true"
              />
              <span>
                আপনার {aiSummary.pending.toLocaleString("bn-BD")}টি কনটেন্ট
                অ্যাডমিন রিভিউয়ের জন্য সাময়িকভাবে অপ্রকাশিত রয়েছে। নিজের
                ভাষায় সম্পাদনা করে পুনরায় স্ক্যান করতে পারেন।
              </span>
            </div>
          )}
        </section>
      )}

      {/* Filter Bar */}
      <div className="space-y-3 rounded-2xl border border-[var(--surface-border)] bg-[var(--surface-card)] p-3.5 sm:p-4">
        {/* Status Tabs */}
        <div
          role="tablist"
          aria-label="পোস্টের অবস্থা অনুযায়ী ফিল্টার"
          className="flex flex-wrap gap-1.5"
        >
          {STATUS_TABS.map((tab) => {
            const active = statusTab === tab.key;
            const count = getTabCount(tab.key);
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setStatusTab(tab.key);
                  setPage(1);
                }}
                className={`inline-flex min-h-9 items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors sm:text-sm ${
                  active
                    ? "bg-[var(--accent-primary)] text-[var(--accent-foreground)]"
                    : "bg-zinc-400/10 text-zinc-700 hover:bg-zinc-400/20 dark:text-zinc-300"
                }`}
              >
                <span>{tab.label}</span>
                {count !== null && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-xs tabular-nums ${
                      active
                        ? "bg-white/20 text-[var(--accent-foreground)]"
                        : "bg-zinc-400/15 text-zinc-600 dark:text-zinc-400"
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Search, Type, Sort */}
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-12">
          <div className="relative sm:col-span-6">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-zinc-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => {
                setSearchInput(e.target.value);
                setPage(1);
              }}
              placeholder="শিরোনাম দিয়ে খুঁজুন..."
              aria-label="পোস্ট খুঁজুন"
              className="min-h-10 w-full rounded-xl border border-[var(--surface-border)] bg-zinc-400/10 pr-3 pl-9 text-sm text-zinc-900 placeholder:text-zinc-500 focus:border-[var(--accent-primary)] focus:outline-none dark:text-zinc-100"
            />
          </div>

          <div className="sm:col-span-3">
            <select
              value={typeFilter}
              onChange={(e) => {
                setTypeFilter(e.target.value as CommunityTypeFilter);
                setPage(1);
              }}
              aria-label="পোস্টের ধরন"
              className="min-h-10 w-full rounded-xl border border-[var(--surface-border)] bg-zinc-400/10 px-3 text-sm text-zinc-900 focus:border-[var(--accent-primary)] focus:outline-none dark:bg-zinc-900 dark:text-zinc-100"
            >
              <option value="all">সব ধরন</option>
              <option value="question">প্রশ্ন</option>
              <option value="article">আর্টিকেল</option>
            </select>
          </div>

          <div className="sm:col-span-3">
            <select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value as CommunityMyPostsSort);
                setPage(1);
              }}
              aria-label="সাজানোর ক্রম"
              className="min-h-10 w-full rounded-xl border border-[var(--surface-border)] bg-zinc-400/10 px-3 text-sm text-zinc-900 focus:border-[var(--accent-primary)] focus:outline-none dark:bg-zinc-900 dark:text-zinc-100"
            >
              <option value="latest">সাম্প্রতিক</option>
              <option value="views">সর্বাধিক দেখা</option>
              <option value="votes">সর্বাধিক ভোট</option>
            </select>
          </div>
        </div>
      </div>

      {/* Content Area */}
      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className="h-28 animate-pulse rounded-2xl border border-[var(--surface-border)] bg-zinc-400/10"
            />
          ))}
        </div>
      ) : error ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-red-200 bg-red-500/5 p-8 text-center dark:border-red-900/40">
          <AlertCircle className="size-8 text-red-500" aria-hidden="true" />
          <p className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
            {error}
          </p>
          <button
            type="button"
            onClick={() => void loadPosts()}
            className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-[var(--surface-border)] bg-[var(--surface-card)] px-4 text-sm font-medium text-zinc-800 hover:bg-zinc-400/10 dark:text-zinc-100"
          >
            <RefreshCw className="size-4" aria-hidden="true" />
            আবার চেষ্টা করুন
          </button>
        </div>
      ) : visiblePosts.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-[var(--surface-border)] bg-[var(--surface-card)] p-10 text-center">
          <FileText className="size-10 text-zinc-400" aria-hidden="true" />
          <div className="space-y-1">
            <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
              কোনো পোস্ট পাওয়া যায়নি
            </h2>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              {aiRiskFilter
                ? "এই AI ঝুঁকি ফিল্টারে বর্তমান পৃষ্ঠায় কোনো পোস্ট পাওয়া যায়নি।"
                : "এই ফিল্টারে এখনো কোনো পোস্ট নেই। নতুন প্রশ্ন বা আর্টিকেল লিখে শুরু করুন।"}
            </p>
          </div>
          {aiRiskFilter ? (
            <button
              type="button"
              onClick={() => setAiRiskFilter("")}
              className="mt-1 inline-flex min-h-10 items-center gap-2 rounded-xl border border-[var(--surface-border)] px-4 py-2 text-sm font-semibold text-zinc-800 hover:bg-zinc-400/10 dark:text-zinc-100"
            >
              AI ঝুঁকি ফিল্টার মুছুন
            </button>
          ) : (
            <Link
              href="/community/create"
              className="mt-1 inline-flex min-h-10 items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-sm font-semibold text-[var(--accent-foreground)] hover:bg-[var(--accent-hover)]"
            >
              <PenSquare className="size-4" aria-hidden="true" />
              নতুন পোস্ট তৈরি করুন
            </Link>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {visiblePosts.map((post) => {
            const isQuestion = post.type === "question";
            const isSolved = Boolean(post.is_solved || post.accepted_answer_id);
            const statusBadge = getStatusBadge(post.status);
            const upvotes = post.upvotes_count ?? 0;
            const downvotes = post.downvotes_count ?? 0;
            const votesTooltip = `আপভোট: ${upvotes} · ডাউনভোট: ${downvotes}`;
            const dateValue = post.published_at || post.created_at;
            const excerpt =
              post.excerpt ||
              (post.body ? stripPostFormatting(post.body).slice(0, 140) : "");
            const riskItem = findAiRiskForPost(post);
            const riskType = riskItem?.type || COMMUNITY_AI_RISK_TYPE;
            const riskKey = `${riskType}:${String(post.id)}`;
            const rescanState = rescanFeedback[riskKey];
            const riskStyleInfo = riskItem
              ? (riskStyle[riskItem.risk] ?? riskStyle.unknown)
              : null;

            return (
              <article
                key={post.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-[var(--surface-border)] bg-[var(--surface-card)] p-4 transition-colors hover:bg-zinc-400/5 sm:flex-row sm:items-center sm:p-5"
              >
                <div className="min-w-0 flex-1 space-y-2">
                  {/* Badges */}
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${statusBadge.classes}`}
                    >
                      {statusBadge.label}
                    </span>

                    <span className="inline-flex items-center gap-1 rounded-full bg-zinc-400/15 px-2.5 py-0.5 text-xs font-medium text-zinc-700 dark:text-zinc-300">
                      {isQuestion ? (
                        <>
                          <HelpCircle className="size-3.5" aria-hidden="true" />
                          প্রশ্ন
                        </>
                      ) : (
                        <>
                          <BookOpen className="size-3.5" aria-hidden="true" />
                          আর্টিকেল
                        </>
                      )}
                    </span>

                    {isQuestion && isSolved && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[var(--status-success-soft)] px-2.5 py-0.5 text-xs font-semibold text-[var(--status-success)]">
                        <CheckCircle2 className="size-3.5" aria-hidden="true" />
                        সমাধান হয়েছে
                      </span>
                    )}

                    {riskItem && riskStyleInfo ? (
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${riskStyleInfo.bg} ${riskStyleInfo.text}`}
                      >
                        <ShieldAlert className="size-3.5" aria-hidden="true" />
                        {riskItem.score !== null
                          ? `${Math.round(riskItem.score)}% · `
                          : ""}
                        {riskItem.risk_label}
                      </span>
                    ) : (
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${riskStyle.unknown.bg} ${riskStyle.unknown.text}`}
                      >
                        AI স্ক্যান হয়নি
                      </span>
                    )}

                    {riskItem?.is_approved && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[var(--status-success-soft)] px-2.5 py-0.5 text-xs font-semibold text-[var(--status-success)]">
                        <ShieldCheck className="size-3.5" aria-hidden="true" />
                        অ্যাডমিন অনুমোদিত
                      </span>
                    )}
                  </div>

                  {/* Title (link only when published) */}
                  <h3 className="text-base font-semibold leading-snug text-zinc-900 dark:text-zinc-100">
                    {post.status === "published" && post.slug ? (
                      <Link
                        href={`/community/${encodeURIComponent(post.slug)}`}
                        className="hover:text-[var(--accent-ink)] hover:underline"
                      >
                        {post.title}
                      </Link>
                    ) : (
                      <span>{post.title}</span>
                    )}
                  </h3>

                  {excerpt && (
                    <p className="line-clamp-1 text-sm text-zinc-600 dark:text-zinc-400">
                      {excerpt}
                    </p>
                  )}

                  {riskItem?.is_pending && (
                    <p className="flex items-start gap-1.5 text-xs font-medium text-[var(--status-warn)]">
                      <AlertTriangle
                        className="mt-0.5 size-3.5 shrink-0"
                        aria-hidden="true"
                      />
                      <span>
                        {riskItem.message ||
                          "অ্যাডমিন রিভিউয়ের জন্য সাময়িকভাবে অপ্রকাশিত।"}
                      </span>
                    </p>
                  )}

                  {rescanState?.message && (
                    <p
                      className={`text-xs font-medium ${
                        rescanState.isError
                          ? "text-[var(--status-danger)]"
                          : "text-[var(--accent-ink)]"
                      }`}
                    >
                      {rescanState.message}
                    </p>
                  )}

                  {/* Metrics */}
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-zinc-500 tabular-nums dark:text-zinc-400">
                    <span
                      className="inline-flex items-center gap-1"
                      title="দেখা হয়েছে"
                    >
                      <Eye className="size-3.5" aria-hidden="true" />
                      {post.views_count ?? 0}
                    </span>

                    <span
                      className="inline-flex items-center gap-1 cursor-help"
                      title={votesTooltip}
                      aria-label={`মোট ভোট ${post.votes_count ?? 0} (${votesTooltip})`}
                    >
                      <ArrowBigUp className="size-4" aria-hidden="true" />
                      {post.votes_count ?? 0}
                    </span>

                    <span
                      className="inline-flex items-center gap-1"
                      title="উত্তর ও মন্তব্য"
                    >
                      <MessageSquare className="size-3.5" aria-hidden="true" />
                      {post.answers_count ?? post.comments_count ?? 0}
                    </span>

                    {dateValue && (
                      <time dateTime={dateValue}>
                        {formatDateBn(dateValue)}
                      </time>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => void openReportModal(post, riskItem)}
                    className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-[var(--surface-border)] px-3 py-2 text-xs font-semibold text-zinc-800 transition-colors hover:bg-[var(--accent-soft)] hover:text-[var(--accent-ink)] dark:text-zinc-200"
                  >
                    <FileSearch className="size-3.5" aria-hidden="true" />
                    AI রিপোর্ট
                  </button>

                  <button
                    type="button"
                    disabled={Boolean(rescanState?.loading)}
                    onClick={() => void handleRescan(riskType, post.id)}
                    className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-[var(--surface-border)] px-3 py-2 text-xs font-semibold text-zinc-800 transition-colors hover:bg-[var(--accent-soft)] hover:text-[var(--accent-ink)] disabled:opacity-50 dark:text-zinc-200"
                  >
                    <RefreshCw
                      className={`size-3.5 ${rescanState?.loading ? "animate-spin" : ""}`}
                      aria-hidden="true"
                    />
                    {riskItem ? "পুনরায় স্ক্যান" : "AI স্ক্যান"}
                  </button>

                  <Link
                    href={`/settings/community/${post.id}/edit`}
                    className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-[var(--surface-border)] px-3.5 py-2 text-xs font-semibold text-zinc-800 transition-colors hover:bg-[var(--accent-soft)] hover:text-[var(--accent-ink)] dark:text-zinc-200"
                  >
                    <Edit3 className="size-3.5" aria-hidden="true" />
                    সম্পাদনা
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {!loading && !error && meta.last_page > 1 && (
        <nav
          aria-label="পৃষ্ঠা নেভিগেশন"
          className="flex items-center justify-between gap-3 border-t border-[var(--surface-border)] pt-4"
        >
          <p className="text-xs text-zinc-500 tabular-nums dark:text-zinc-400">
            পৃষ্ঠা {meta.current_page} / {meta.last_page} (মোট {meta.total}টি)
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={meta.current_page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex min-h-9 items-center gap-1 rounded-xl border border-[var(--surface-border)] px-3 text-xs font-medium text-zinc-700 hover:bg-zinc-400/10 disabled:opacity-40 dark:text-zinc-300"
            >
              <ChevronLeft className="size-4" aria-hidden="true" />
              পূর্ববর্তী
            </button>
            <button
              type="button"
              disabled={meta.current_page >= meta.last_page}
              onClick={() => setPage((p) => Math.min(meta.last_page, p + 1))}
              className="inline-flex min-h-9 items-center gap-1 rounded-xl border border-[var(--surface-border)] px-3 text-xs font-medium text-zinc-700 hover:bg-zinc-400/10 disabled:opacity-40 dark:text-zinc-300"
            >
              পরবর্তী
              <ChevronRight className="size-4" aria-hidden="true" />
            </button>
          </div>
        </nav>
      )}

      {/* Detailed AI Report Modal */}
      <AiRiskReportModal
        open={Boolean(reportTarget)}
        onClose={() => {
          setReportTarget(null);
          setReportDetail(null);
          setReportError(null);
        }}
        postTitle={reportTarget?.title}
        item={reportDetail}
        loading={reportLoading}
        error={reportError}
        rescanning={Boolean(
          reportTarget &&
          rescanFeedback[`${reportTarget.type}:${String(reportTarget.id)}`]
            ?.loading,
        )}
        onRefresh={() => {
          if (reportTarget) {
            void openReportModal(
              {
                id: Number(reportTarget.id),
                type: reportTarget.type as CommunityPost["type"],
                title: reportTarget.title,
              } as CommunityPost,
              reportDetail ?? undefined,
            );
          }
        }}
        onRescan={() => {
          if (reportTarget) {
            void handleRescan(reportTarget.type, reportTarget.id);
          }
        }}
      />
    </div>
  );
}
