"use client";

import { useCallback, useEffect, useState } from "react";
import {
  getItemRisk,
  getMyRisk,
  rescanItem,
  riskStyle,
  type CreatorItem,
  type CreatorSummary,
  type Risk,
} from "@/lib/ai-check";

type TokenGetter = () => string | null | Promise<string | null>;

/**
 * Creator dashboard-e boshan:
 *   <CreatorAiRisk getToken={() => session?.accessToken ?? null} />
 * getToken e apnar Sanctum token dewa function din.
 */
export default function CreatorAiRisk({ getToken }: { getToken: TokenGetter }) {
  const [items, setItems] = useState<CreatorItem[]>([]);
  const [summary, setSummary] = useState<CreatorSummary | null>(null);
  const [risk, setRisk] = useState<Risk | "">("");
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const [detail, setDetail] = useState<Record<string, CreatorItem>>({});
  const [msg, setMsg] = useState("");

  const load = useCallback(
    async (p: number, r: Risk | "", append: boolean) => {
      setLoading(true);
      setError("");
      try {
        const token = await getToken();
        if (!token) throw new Error("লগইন করুন");
        const res = await getMyRisk(token, { page: p, risk: r });
        setSummary(res.summary);
        setItems((prev) => (append ? [...prev, ...res.data] : res.data));
        setPage(res.meta.current_page);
        setLastPage(res.meta.last_page);
      } catch (e: any) {
        setError(e?.message ?? "লোড করা যায়নি");
      } finally {
        setLoading(false);
      }
    },
    [getToken],
  );

  useEffect(() => {
    load(1, risk, false);
  }, [risk, load]);

  async function toggle(it: CreatorItem) {
    const key = `${it.type}:${it.id}`;
    if (open === key) return setOpen(null);
    setOpen(key);
    if (!detail[key]) {
      try {
        const token = await getToken();
        if (token) {
          const full = await getItemRisk(token, it.type, it.id);
          setDetail((d) => ({ ...d, [key]: full }));
        }
      } catch (e: any) {
        setMsg(e?.message ?? "বিস্তারিত পাওয়া যায়নি");
      }
    }
  }

  async function rescan(it: CreatorItem) {
    try {
      const token = await getToken();
      if (!token) return;
      setMsg(await rescanItem(token, it.type, it.id));
    } catch (e: any) {
      setMsg(e?.message ?? "স্ক্যান শুরু করা যায়নি");
    }
  }

  const tabs: { key: Risk | ""; label: string }[] = [
    { key: "", label: "সব" },
    { key: "high", label: "উচ্চ" },
    { key: "medium", label: "মাঝারি" },
    { key: "low", label: "কম" },
  ];

  return (
    <section className="space-y-5">
      <h2 className="text-xl font-bold">আমার কনটেন্টের AI-ঝুঁকি</h2>

      {summary && (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
          {[
            ["মোট", summary.total],
            ["উচ্চ ঝুঁকি", summary.high],
            ["মাঝারি", summary.medium],
            ["কম ঝুঁকি", summary.low],
            ["গড় AI %", `${summary.avg}%`],
          ].map(([l, v]) => (
            <div
              key={String(l)}
              className="rounded-xl border p-3 dark:border-gray-700"
            >
              <div className="text-xs text-gray-500">{l}</div>
              <div className="text-xl font-semibold">{v}</div>
            </div>
          ))}
        </div>
      )}

      {summary && summary.pending > 0 && (
        <div className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800 dark:bg-amber-900/30 dark:text-amber-200">
          আপনার {summary.pending} টি কনটেন্ট অ্যাডমিন রিভিউয়ের জন্য সাময়িকভাবে
          অপ্রকাশিত। নিজের ভাষায় সম্পাদনা করুন।
        </div>
      )}

      <div className="flex gap-2">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setRisk(t.key)}
            type="button"
            className={`rounded-full border px-3 py-1 text-sm dark:border-gray-700 ${risk === t.key ? "bg-blue-600 text-white" : ""}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {msg && (
        <div className="rounded-lg bg-blue-50 p-2 text-sm text-blue-700 dark:bg-blue-900/30 dark:text-blue-200">
          {msg}
        </div>
      )}
      {error && (
        <div className="rounded-lg bg-red-50 p-2 text-sm text-red-700">
          {error}
        </div>
      )}

      <ul className="space-y-3">
        {items.map((it) => {
          const key = `${it.type}:${it.id}`;
          const s = riskStyle[it.risk];
          const d = detail[key];
          return (
            <li
              key={key}
              className="rounded-xl border p-4 dark:border-gray-700"
            >
              <button
                type="button"
                onClick={() => toggle(it)}
                className="flex w-full items-start justify-between gap-3 text-left"
              >
                <div>
                  <div className="font-medium">
                    {it.title || "(শিরোনাম নেই)"}
                  </div>
                  <div className="text-xs text-gray-500">
                    {it.type_label} · {it.word_count} শব্দ
                  </div>
                </div>
                <div className="text-right">
                  <span
                    className={`rounded-full px-2 py-1 text-xs ${s.bg} ${s.text}`}
                  >
                    {it.score !== null ? `${it.score}% · ` : ""}
                    {it.risk_label}
                  </span>
                  {it.is_pending && (
                    <div className="mt-1 text-xs text-red-600">
                      রিভিউয়ের জন্য অপ্রকাশিত
                    </div>
                  )}
                  {it.is_approved && (
                    <div className="mt-1 text-xs text-green-600">
                      অ্যাডমিন অনুমোদিত
                    </div>
                  )}
                </div>
              </button>

              {it.score !== null && (
                <div className="mt-3 h-1.5 rounded bg-gray-200 dark:bg-gray-700">
                  <div
                    className={`h-1.5 rounded ${s.bar}`}
                    style={{ width: `${it.score}%` }}
                  />
                </div>
              )}

              {open === key && (
                <div className="mt-4 space-y-3 border-t pt-3 dark:border-gray-700">
                  {it.message && (
                    <p className="text-sm text-red-600">{it.message}</p>
                  )}
                  {!d && <p className="text-sm text-gray-500">লোড হচ্ছে...</p>}
                  {d?.layers?.map((l) => (
                    <div key={l.key} className="text-sm">
                      <div className="flex justify-between">
                        <span>{l.label}</span>
                        <span className="text-gray-500">
                          {l.score === null ? "—" : `${Math.round(l.score)}%`}
                        </span>
                      </div>
                      {l.score !== null &&
                        l.notes.map((n, i) => (
                          <p key={i} className="text-xs text-gray-500">
                            • {n}
                          </p>
                        ))}
                    </div>
                  ))}
                  {d?.tips && d.tips.length > 0 && (
                    <ul className="list-disc space-y-1 rounded-lg bg-blue-50 p-3 pl-7 text-sm dark:bg-blue-900/20">
                      {d.tips.map((t, i) => (
                        <li key={i}>{t}</li>
                      ))}
                    </ul>
                  )}
                  <div className="flex items-center justify-between">
                    <p className="text-xs text-gray-500">{d?.disclaimer}</p>
                    <button
                      type="button"
                      onClick={() => rescan(it)}
                      className="rounded-lg border px-3 py-1 text-xs dark:border-gray-700"
                    >
                      এডিটের পর আবার স্ক্যান
                    </button>
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ul>

      {!loading && items.length === 0 && !error && (
        <p className="text-sm text-gray-500">কোনো স্ক্যান করা কনটেন্ট নেই।</p>
      )}
      {loading && <p className="text-sm text-gray-500">লোড হচ্ছে...</p>}
      {!loading && page < lastPage && (
        <button
          type="button"
          onClick={() => load(page + 1, risk, true)}
          className="rounded-lg border px-4 py-2 text-sm dark:border-gray-700"
        >
          আরও দেখুন
        </button>
      )}
    </section>
  );
}
