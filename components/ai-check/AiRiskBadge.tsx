"use client";

import { useEffect, useState } from "react";
import { getItemRisk, riskStyle, type CreatorItem } from "@/lib/ai-check";

/**
 * Creator-er nijer post/page-e chhoto badge:
 *   <AiRiskBadge type="intro-bd" id={post.id} getToken={() => token} />
 * Creator na hole (404/401) kichui dekhabe na.
 */
export default function AiRiskBadge({
  type,
  id,
  getToken,
}: {
  type: string;
  id: string | number;
  getToken: () => string | null | Promise<string | null>;
}) {
  const [item, setItem] = useState<CreatorItem | null>(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const token = await getToken();
        if (!token) return;
        const r = await getItemRisk(token, type, id);
        if (alive) setItem(r);
      } catch {
        /* creator noy / scan hoyni */
      }
    })();
    return () => {
      alive = false;
    };
  }, [type, id, getToken]);

  if (!item || item.score === null) return null;
  const s = riskStyle[item.risk];

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs ${s.bg} ${s.text}`}
      title="শুধু আপনি এটি দেখতে পাচ্ছেন"
    >
      AI ঝুঁকি: {item.score}% · {item.risk_label}
    </span>
  );
}
