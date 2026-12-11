"use client";

import { useCallback, useEffect, useSyncExternalStore } from "react";
import { getVisitorId } from "@/lib/visitor-id";

export type ContentViewType =
  | "community-post"
  | "community_post"
  | "community_answer"
  | "tourism"
  | "history"
  | "establishment"
  | "person"
  | "intro"
  | "holiday"
  | "sign"
  | "basic_islam"
  | "dowa"
  | "buy_sell_post"
  | "app"
  | "news";

interface ViewApiResult {
  counted: boolean;
  views_count?: number;
}

const inFlightRequests = new Map<string, Promise<ViewApiResult | null>>();
const recentlyDispatched = new Map<string, number>();
const viewCountStore = new Map<string, number>();
const storeListeners = new Set<() => void>();
const DEDUP_WINDOW_MS = 2000;

function subscribeToViewStore(listener: () => void): () => void {
  storeListeners.add(listener);
  return () => {
    storeListeners.delete(listener);
  };
}

function notifyViewStore(): void {
  for (const listener of storeListeners) {
    listener();
  }
}

function defaultBanglaFormatter(count: number): string {
  try {
    return count.toLocaleString("bn-BD");
  } catch {
    return String(count);
  }
}

function normalizeViewType(type: ContentViewType): ContentViewType {
  return type === "community-post" ? "community_post" : type;
}

function dispatchViewRequest(
  type: ContentViewType,
  slug: string,
  visitorId: string,
  contentKey: string,
): Promise<ViewApiResult | null> {
  const normalizedType = normalizeViewType(type);
  const existing = inFlightRequests.get(contentKey);
  if (existing) {
    return existing;
  }

  const lastDispatchedAt = recentlyDispatched.get(contentKey);
  if (
    typeof lastDispatchedAt === "number" &&
    Date.now() - lastDispatchedAt < DEDUP_WINDOW_MS
  ) {
    return Promise.resolve(null);
  }
  recentlyDispatched.set(contentKey, Date.now());

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (visitorId) {
    headers["X-Visitor-Id"] = visitorId;
  }

  const requestPromise = fetch("/api/views", {
    method: "POST",
    headers,
    body: JSON.stringify({
      type: normalizedType,
      key: slug,
      ...(visitorId ? { visitor_id: visitorId } : {}),
    }),
    keepalive: true,
  })
    .then(async (res): Promise<ViewApiResult | null> => {
      if (!res.ok) return null;

      const data = (await res.json().catch(() => null)) as Record<
        string,
        unknown
      > | null;
      if (!data || typeof data !== "object") return null;

      const hasCountedFlag = typeof data.counted === "boolean";
      const parsedCount =
        typeof data.views_count === "number"
          ? data.views_count
          : typeof data.views_count === "string" &&
              data.views_count.trim() !== ""
            ? Number(data.views_count)
            : Number.NaN;
      const validCount =
        Number.isFinite(parsedCount) && parsedCount >= 0
          ? parsedCount
          : undefined;

      if (!hasCountedFlag && validCount === undefined) {
        return null;
      }

      if (validCount !== undefined) {
        viewCountStore.set(contentKey, validCount);
        notifyViewStore();
      }

      return {
        counted: Boolean(data.counted),
        views_count: validCount,
      };
    })
    .catch(() => null)
    .finally(() => {
      inFlightRequests.delete(contentKey);
    });

  inFlightRequests.set(contentKey, requestPromise);
  return requestPromise;
}

export interface UseTrackViewOptions {
  type: ContentViewType;
  slug: string;
  initial?: number;
  enabled?: boolean;
}

export function useTrackView({
  type,
  slug,
  initial = 0,
  enabled = true,
}: UseTrackViewOptions): number {
  const safeInitial = Number.isFinite(initial) ? initial : 0;
  const normalizedType = normalizeViewType(type);
  const contentKey = `${normalizedType}:${slug}`;

  const getSnapshot = useCallback((): number | undefined => {
    return viewCountStore.get(contentKey);
  }, [contentKey]);

  const storedCount = useSyncExternalStore(
    subscribeToViewStore,
    getSnapshot,
    () => undefined,
  );

  useEffect(() => {
    if (!enabled || !type || !slug) return;
    const visitorId = getVisitorId();
    void dispatchViewRequest(type, slug, visitorId, contentKey);
  }, [type, slug, contentKey, enabled]);

  return typeof storedCount === "number" ? storedCount : safeInitial;
}

export interface ViewCounterProps {
  type: ContentViewType;
  slug: string;
  initial?: number | null;
  className?: string;
  formatter?: (count: number) => string;
  suffix?: string;
}

export function ViewCounter({
  type,
  slug,
  initial = 0,
  className,
  formatter = defaultBanglaFormatter,
  suffix = "",
}: ViewCounterProps) {
  const count = useTrackView({
    type,
    slug,
    initial: typeof initial === "number" ? initial : 0,
  });

  return (
    <span className={className}>
      {formatter(count)}
      {suffix}
    </span>
  );
}

export function ViewTracker({
  type,
  slug,
}: {
  type: ContentViewType;
  slug: string;
}) {
  useTrackView({ type, slug, initial: 0 });
  return null;
}
